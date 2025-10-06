# Trolley Tracks 🚂

A multiplayer party game where players predict each other's choices through branching decision paths.

## Quick Start

### 1. Install & Run

```bash
# Install dependencies (first time only)
cd server && npm install
cd ../client && npm install

# Start the server
cd ../server && npm start

# In a new terminal, start the client
cd ../client && npm run dev
```

### 2. Play the Game

**On your computer (host):**
- Open: `http://localhost:5173?mode=browser`
- You'll see the session ID on screen

**On phones (players):**
- Open: `http://localhost:5173?mode=mobile`
- Enter the session ID
- Choose username, color, and icon
- Press "Begin Game" when ready (need 2+ players)

## Network Play (Multiple Devices)

1. Find your computer's IP address:
   ```bash
   # Mac/Linux
   ifconfig | grep "inet "

   # Windows
   ipconfig
   ```

2. Update `client/.env`:
   ```
   VITE_SERVER_URL=http://YOUR_IP:3001
   ```

3. On phones, visit: `http://YOUR_IP:5173?mode=mobile`

## How to Play

1. **Round starts**: 90 seconds to make your picks
2. **First**: Choose where YOU will end up (Station 1-8)
3. **Then**: Guess where each OTHER player will end up
4. **Scoring**: 1 point for each correct guess
5. **Winner**: Highest score after 5 rounds!

## Ports

- Client: `5173`
- Server: `3001`

## Tech Stack

- React + Vite
- Node.js + Express
- Socket.IO

## Documentation

See `CLAUDE.md` for detailed development guide.

## PRD

See `prd.md` for full product requirements.
