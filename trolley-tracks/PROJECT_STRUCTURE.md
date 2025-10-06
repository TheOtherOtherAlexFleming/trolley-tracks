# Trolley Tracks - Project Structure

```
trolley-tracks/
│
├── README.md                      # Quick start guide
├── CLAUDE.md                      # Detailed development documentation
├── PROJECT_STRUCTURE.md           # This file
├── .gitignore                     # Git ignore rules
├── start-server.sh               # Quick server start script
├── start-client.sh               # Quick client start script
│
├── client/                        # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── BrowserView.jsx           # Main browser view container
│   │   │   ├── MobileView.jsx            # Main mobile view container
│   │   │   │
│   │   │   ├── browser/                  # Desktop/host components
│   │   │   │   ├── MainMenu.jsx          # Lobby screen with session ID
│   │   │   │   ├── MainMenu.css
│   │   │   │   ├── GameRound.jsx         # Active game round display
│   │   │   │   ├── GameRound.css
│   │   │   │   ├── Leaderboard.jsx       # End game standings
│   │   │   │   └── Leaderboard.css
│   │   │   │
│   │   │   └── mobile/                   # Mobile player components
│   │   │       ├── MobileLogin.jsx       # Session join screen
│   │   │       ├── MobileLogin.css
│   │   │       ├── MobileLobby.jsx       # Waiting room
│   │   │       ├── MobileLobby.css
│   │   │       ├── MobileGame.jsx        # Round selection interface
│   │   │       ├── MobileGame.css
│   │   │       ├── MobileLeaderboard.jsx # Game over screen
│   │   │       └── MobileLeaderboard.css
│   │   │
│   │   ├── App.jsx                       # Root component
│   │   ├── App.css                       # Global styles
│   │   ├── constants.js                  # Colors, icons, config
│   │   └── main.jsx                      # React entry point
│   │
│   ├── public/                           # Static assets
│   ├── index.html                        # HTML template
│   ├── vite.config.js                    # Vite configuration
│   ├── .env                              # Environment variables
│   └── package.json                      # Client dependencies
│
└── server/                        # Node.js backend
    ├── index.js                          # Express + Socket.IO server
    ├── gameState.js                      # Game state management class
    ├── decisions.js                      # 18 decision questions
    └── package.json                      # Server dependencies
```

## Component Hierarchy

### Browser View Flow
```
BrowserView
├── MainMenu (LOBBY)
├── GameRound (PLAYING / ROUND_REVEAL)
│   ├── Score Header
│   ├── Track Network (decision tree visualization)
│   ├── Stations (1-8)
│   ├── Shame Overlay (conditional)
│   └── Next Round Button (conditional)
└── Leaderboard (GAME_OVER)
```

### Mobile View Flow
```
MobileView
├── MobileLogin (LOGIN)
├── MobileLobby (LOBBY)
├── MobileGame (PLAYING)
│   ├── Selection Prompt
│   ├── Station Grid (1-8)
│   └── Progress Indicator
├── Locked Screen (LOCKED)
└── MobileLeaderboard (GAME_OVER)
```

## State Management

### Game States
1. **LOBBY** - Waiting for players
2. **PLAYING** - Active round with timer
3. **ROUND_REVEAL** - Showing results
4. **GAME_OVER** - Final leaderboard
5. **LOCKED** - Mobile only, waiting for results

### Data Flow
```
Client (Browser) → Socket.IO → Server → GameState
                                  ↓
Client (Mobile) ← Socket.IO ← Server ← Decision Tree Generator
```

## Key Files to Understand

### Core Logic
- **server/gameState.js** - All game rules, scoring, session management
- **server/index.js** - Socket event handlers

### Game Flow
- **client/src/components/BrowserView.jsx** - Host state management
- **client/src/components/MobileView.jsx** - Player state management

### UI Components
- **client/src/components/mobile/MobileGame.jsx** - Selection workflow
- **client/src/components/browser/GameRound.jsx** - Round visualization

## Adding Features

### New Decision Questions
→ Edit `server/decisions.js`

### New Colors/Icons
→ Edit `client/src/constants.js`

### Game Rules
→ Edit `server/gameState.js`

### Styling
→ Edit respective `.css` files in component folders

### Network Configuration
→ Edit `client/.env` and `client/vite.config.js`
