# Trolley Tracks - Game Development Guide

## Project Overview
Trolley Tracks is a multiplayer decision-making game built with React and Node.js. Players use their phones to predict each other's choices through branching decision paths in a trolley problem-themed game.

## Architecture

### Tech Stack
- **Frontend**: React (Vite)
- **Backend**: Node.js + Express
- **Real-time Communication**: Socket.IO
- **State Management**: In-memory (no database for MVP)

### Project Structure
```
trolley-tracks/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── browser/      # Desktop/host views
│   │   │   │   ├── MainMenu.jsx
│   │   │   │   ├── GameRound.jsx
│   │   │   │   └── Leaderboard.jsx
│   │   │   └── mobile/       # Mobile player views
│   │   │       ├── MobileLogin.jsx
│   │   │       ├── MobileLobby.jsx
│   │   │       ├── MobileGame.jsx
│   │   │       └── MobileLeaderboard.jsx
│   │   ├── constants.js      # Colors, icons, server URL
│   │   └── App.jsx           # Main app component
│   └── package.json
│
└── server/                    # Node.js backend
    ├── index.js              # Express + Socket.IO server
    ├── gameState.js          # Game state manager
    ├── decisions.js          # 18 decision questions
    └── package.json
```

## Getting Started

### Prerequisites
- Node.js (v18+ recommended, though v19 works with warnings)
- npm

### Installation

1. **Install server dependencies:**
```bash
cd trolley-tracks/server
npm install
```

2. **Install client dependencies:**
```bash
cd trolley-tracks/client
npm install
```

### Running the Game

#### For Local Development (Single Computer)

1. **Start the server:**
```bash
cd server
npm start
```
Server runs on `http://localhost:3001`

2. **Start the client (in a new terminal):**
```bash
cd client
npm run dev
```
Client runs on `http://localhost:5173`

3. **Access the game:**
- Browser (host): `http://localhost:5173?mode=browser`
- Mobile (player): `http://localhost:5173?mode=mobile`

#### For Network Play (Multiple Devices)

1. **Find your local IP address:**
```bash
# macOS/Linux
ipconfig getifaddr en0
# or
ifconfig | grep "inet "

# Windows
ipconfig
```

2. **Update client/.env:**
```
VITE_SERVER_URL=http://YOUR_LOCAL_IP:3001
```

3. **Start server and client as above**

4. **Access from devices on same network:**
- Host (desktop): `http://YOUR_LOCAL_IP:5173?mode=browser`
- Players (phones): `http://YOUR_LOCAL_IP:5173?mode=mobile`

## Game Flow

### 1. Session Creation
- Host opens browser view → server creates session with 4-character ID
- Session ID displayed on screen

### 2. Player Login (Mobile)
- Players enter session ID
- Choose username, color, and icon
- Join lobby (max 6 players)

### 3. Game Start
- Any player presses "Begin Game" (requires 2+ players)
- Server generates random decision tree for round 1

### 4. Round Play
- 90-second timer starts
- Players select:
  1. Their own destination station (1-8)
  2. Guess each other player's station
- Selections lock when submitted (no undo)

### 5. Round Resolution
- When timer expires OR all players submit:
  - Shame list shows players who didn't finish
  - Player destinations revealed on browser
  - Points awarded (1 point per correct guess)
  - Incorrect guesses displayed

### 6. Next Round
- "Next Round" button appears
- Repeats for 5 rounds total

### 7. Game Over
- Leaderboard with rankings and medals
- "Continue?" button resets game

## Key Features Implemented

### Core Mechanics
- ✅ Session-based multiplayer (up to 6 players)
- ✅ Random decision tree generation (7 questions → 8 stations)
- ✅ 90-second round timer
- ✅ Sequential player selection workflow
- ✅ Scoring system (1 point per correct guess)
- ✅ 5-round game structure
- ✅ Player disconnection handling

### UI Components
- ✅ Browser host view with session ID display
- ✅ Mobile login with color/icon selection
- ✅ Player lobby with live updates
- ✅ Game round display with decision tree
- ✅ Shame list for incomplete selections
- ✅ Leaderboard with rankings
- ✅ Train station theme styling

### Technical Features
- ✅ WebSocket real-time sync
- ✅ Automatic view detection (mobile/browser)
- ✅ Manual mode override via URL params
- ✅ Network play support (0.0.0.0 binding)
- ✅ In-memory state management

## Socket Events

### Client → Server
| Event | Data | Description |
|-------|------|-------------|
| `create-session` | - | Create new game session |
| `join-session` | `{sessionId, username, color, icon}` | Join existing session |
| `start-game` | - | Start the game |
| `submit-selections` | `{own: station, guesses: Map}` | Submit player choices |
| `check-timer` | - | Check if timer expired |
| `next-round` | - | Advance to next round |
| `reset-game` | - | Reset game to lobby |

### Server → Client
| Event | Data | Description |
|-------|------|-------------|
| `player-joined` | `{player, players[]}` | New player joined |
| `player-left` | `{socketId, players[]}` | Player disconnected |
| `game-started` | `{decisionTree, currentRound, ...}` | Game began |
| `round-resolved` | `{playerDestinations, correctGuesses, ...}` | Round results |
| `round-started` | `{decisionTree, currentRound, ...}` | New round began |
| `game-over` | `{leaderboard[]}` | Game finished |
| `game-reset` | `{players[]}` | Back to lobby |

## Development Tips

### Adding More Decisions
Edit `server/decisions.js`:
```javascript
{
  id: 19,
  question: "Your question here?",
  optionA: "First option",
  optionB: "Second option"
}
```

### Debugging
- Check browser console for client errors
- Check server terminal for backend logs
- Use `?mode=browser` or `?mode=mobile` to force views

### Testing Solo
- Open browser view in one window
- Open 2+ mobile views in other tabs/windows
- Use different usernames for each

### Network Issues
- Ensure devices on same WiFi network
- Check firewall isn't blocking ports 3001 or 5173
- Use `0.0.0.0` binding (already configured)
- Verify server URL in client/.env matches your IP

## Known Limitations (MVP)

### Not Yet Implemented
- [ ] Trolley movement animations
- [ ] Trail rendering for player paths
- [ ] Stick figure "bonking" animations
- [ ] Freed people celebration
- [ ] Point award animations (5-second pause)
- [ ] Incorrect guess trail visualization
- [ ] Sound effects
- [ ] Tutorial screen
- [ ] Database persistence
- [ ] Save-a-Person mechanic

### Current Behavior
- Decision tree structure is simplified (shows questions, no visual tracks between layers)
- Shame list shows text names, not visual "tied to tracks" animation
- Results display is basic (no animated trolley reveals)
- Points update instantly (no 5-second pause per player)

## Future Enhancements

### Phase 2 Features
1. **Enhanced Animations**
   - Trolley movement along decision paths
   - Colored trails for each player
   - Stick figure interactions
   - Point award celebrations

2. **Visual Improvements**
   - SVG-based track network
   - Better train station aesthetics
   - Animated transitions

3. **Gameplay**
   - Save-a-Person mechanic (PRD section 122-127)
   - Custom decision sets
   - Configurable round count

4. **Technical**
   - Database for game history
   - Player statistics
   - Reconnection with state preservation

## Troubleshooting

### "Session not found"
- Session IDs are case-sensitive
- Sessions only exist while server is running
- Server restart clears all sessions

### Players not seeing updates
- Check Socket.IO connection in browser console
- Verify all devices use same server URL
- Ensure server is running

### Timer not working
- Check system clocks are synchronized
- Verify WebSocket connection is stable

### Mobile view not loading
- Try adding `?mode=mobile` to URL
- Check browser compatibility (modern browsers only)
- Clear browser cache

## Contributing

When making changes:
1. Test with multiple players (2-6)
2. Verify both browser and mobile views
3. Check all round transitions
4. Test disconnect/reconnect scenarios
5. Ensure no console errors

## License
This is an MVP prototype - no formal license yet.

## Credits
Built following the Product Requirements Document in `prd.md`.
