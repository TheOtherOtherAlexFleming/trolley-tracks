# Testing Checklist

## Before First Run

- [ ] Server dependencies installed (`cd server && npm install`)
- [ ] Client dependencies installed (`cd client && npm install`)
- [ ] Server starts without errors (`cd server && npm start`)
- [ ] Client starts without errors (`cd client && npm run dev`)

## Local Testing (Single Computer)

### Basic Flow
- [ ] Browser view loads at `http://localhost:5173?mode=browser`
- [ ] Session ID appears on screen (4 characters)
- [ ] Mobile view loads at `http://localhost:5173?mode=mobile`
- [ ] Can enter session ID successfully
- [ ] Can choose username, color, and icon
- [ ] Player appears in browser lobby after joining
- [ ] Second player can join same session
- [ ] "Begin Game" button works with 2+ players
- [ ] Game starts and shows decision tree
- [ ] Timer counts down from 90 seconds
- [ ] Can select own station (1-8)
- [ ] Can select guesses for other players
- [ ] "Decisions locked!" appears after all selections
- [ ] Round resolves when timer expires or all submit
- [ ] Shame list appears if someone didn't finish
- [ ] Player destinations shown at stations
- [ ] Points awarded correctly
- [ ] "Next Round" button appears
- [ ] 5 rounds complete successfully
- [ ] Leaderboard shows correct rankings
- [ ] "Continue?" button resets game

## Multi-Device Testing

### Network Setup
- [ ] Found local IP address
- [ ] Updated `client/.env` with IP
- [ ] Restarted client after .env change
- [ ] Mobile device on same WiFi network

### Connectivity
- [ ] Host computer browser shows session at `http://YOUR_IP:5173?mode=browser`
- [ ] Phone browser loads at `http://YOUR_IP:5173?mode=mobile`
- [ ] No CORS or connection errors in console
- [ ] Real-time updates work between devices

## Edge Cases

- [ ] Can't start game with only 1 player
- [ ] Player disconnection handled gracefully
- [ ] Player reconnection with same username works
- [ ] Timer expiration triggers round resolution
- [ ] All players submitting early triggers resolution
- [ ] Incomplete selections get 0 points for missing guesses
- [ ] Ties on leaderboard show same rank

## Known Issues to Verify

- [ ] Decision tree displays all 3 layers (1, 2, 4 nodes)
- [ ] 8 stations appear at bottom
- [ ] Colors don't conflict between players
- [ ] Mobile viewport doesn't have scroll issues
- [ ] No console errors during gameplay

## Performance

- [ ] Game playable with 2 players
- [ ] Game playable with 6 players
- [ ] Timer stays synchronized
- [ ] No lag in real-time updates
- [ ] Mobile phone performance acceptable

## Browser Compatibility

### Desktop (Browser View)
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

### Mobile (Player View)
- [ ] iPhone Safari
- [ ] Android Chrome
- [ ] Mobile Firefox (if testing)

## Common Issues & Fixes

### "Session not found"
- Session ID is case-sensitive
- Server must be running
- Check for typos

### Can't connect from phone
- Both devices on same WiFi
- Firewall not blocking ports 3001/5173
- Using IP address, not "localhost"
- .env file updated and client restarted

### Timer doesn't work
- Check browser console for Socket.IO errors
- Verify WebSocket connection established
- Server logs should show "Client connected"

### Players not updating
- Check Socket.IO connection in browser dev tools
- Verify server terminal shows socket events
- Try refreshing both views

## Testing Notes

**Recommended Test Setup:**
- 1 computer (browser view)
- 2-3 phones (mobile views)
- Same WiFi network
- Session with 3-4 players

**Quick Test:**
1. Start server + client
2. Open browser view
3. Note session ID
4. Open 2 mobile tabs
5. Join with different usernames
6. Start game and play 1 round
7. Verify scoring works

**Full Test:**
- Complete all 5 rounds
- Test with max 6 players
- Test disconnection/reconnection
- Test shame list (let timer run out)
- Verify leaderboard ties

## Post-Testing

- [ ] No console errors
- [ ] No server crashes
- [ ] Memory usage reasonable
- [ ] Game resets properly
- [ ] All features from PRD work as expected (MVP scope)
