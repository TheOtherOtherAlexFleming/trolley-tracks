# 🚂 Trolley Tracks - Start Here

Welcome to Trolley Tracks! This guide will help you navigate the project.

## 🎯 I Want To...

### Play the Game Right Now
→ Read **[README.md](README.md)** (2 min)

Quick commands:
```bash
# Terminal 1
cd server && npm install && npm start

# Terminal 2
cd client && npm install && npm run dev

# Then open: http://localhost:5173?mode=browser
```

### Understand What Was Built
→ Read **[BUILD_SUMMARY.md](BUILD_SUMMARY.md)** (5 min)

Summary: Full multiplayer game MVP with 83% of PRD requirements implemented.

### Develop or Modify the Code
→ Read **[CLAUDE.md](CLAUDE.md)** (15 min)

Comprehensive developer documentation covering:
- Architecture
- Socket events
- Game flow
- Component structure
- Troubleshooting

### Navigate the Codebase
→ Read **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** (5 min)

Visual guide to all files and folders with component hierarchy.

### Test the Game
→ Read **[TESTING_CHECKLIST.md](TESTING_CHECKLIST.md)** (10 min)

Complete QA checklist for local and network testing.

### See What's Implemented vs PRD
→ Read **[MVP_STATUS.md](MVP_STATUS.md)** (5 min)

Detailed breakdown of what's complete, partial, or missing.

### Understand the Game Rules
→ Read **[../prd.md](../prd.md)** (20 min)

Original Product Requirements Document with full game design.

## 📁 Documentation Index

| File | Purpose | Read Time |
|------|---------|-----------|
| **README.md** | Quick start guide | 2 min |
| **CLAUDE.md** | Developer documentation | 15 min |
| **BUILD_SUMMARY.md** | What was built | 5 min |
| **PROJECT_STRUCTURE.md** | File organization | 5 min |
| **TESTING_CHECKLIST.md** | QA testing guide | 10 min |
| **MVP_STATUS.md** | Implementation status | 5 min |
| **START_HERE.md** | This file | 1 min |

## 🏗️ Project Structure at a Glance

```
trolley-tracks/
├── 📖 Documentation (this level)
├── 🖥️  server/          - Node.js backend
├── 📱 client/          - React frontend
└── 🚀 start-*.sh      - Quick launch scripts
```

## ⚡ Quick Start Commands

```bash
# Start server (Terminal 1)
./start-server.sh

# Start client (Terminal 2)
./start-client.sh

# Or manually:
cd server && npm start
cd client && npm run dev
```

## 🎮 Game Overview

**Trolley Tracks** is a multiplayer party game where players:
1. Join via phone using a session code
2. Make decisions at branching junctions
3. Predict where other players will end up
4. Score points for correct guesses
5. Compete over 5 rounds

**Players:** 2-6
**Duration:** ~10-15 minutes per game
**Platform:** Web browser (host) + mobile (players)

## 📱 Device Requirements

### Host (Desktop/Laptop)
- Modern web browser (Chrome, Firefox, Safari, Edge)
- WiFi connection
- Screen for all players to see

### Players (Phones)
- Modern mobile browser
- Same WiFi network as host

## 🌐 Network Setup

**Local Play (Same Computer):**
- No setup needed
- Use `localhost:5173`

**WiFi Play (Multiple Devices):**
1. Find your IP: `ifconfig | grep "inet "`
2. Edit `client/.env`: `VITE_SERVER_URL=http://YOUR_IP:3001`
3. Access from phones: `http://YOUR_IP:5173?mode=mobile`

See **CLAUDE.md** for detailed network setup.

## 🛠️ Tech Stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Real-time:** Socket.IO
- **State:** In-memory (no database)

## ✅ What's Working

- ✅ Full multiplayer gameplay
- ✅ Session management
- ✅ Real-time synchronization
- ✅ Scoring system
- ✅ 5-round structure
- ✅ Leaderboard
- ✅ Mobile + desktop views

## 🚧 What's Missing (Visual Polish)

- ⏳ Trolley movement animations
- ⏳ Colored trail paths
- ⏳ Stick figure comedy
- ⏳ Sound effects

**The game is 100% playable**, just simplified visuals.

## 📊 Implementation Status

**Core Gameplay:** ✅ 100%
**UI/UX:** ✅ 100%
**Networking:** ✅ 100%
**Animations:** ❌ 0% (MVP scope)

**Overall:** 83% of full PRD

See **MVP_STATUS.md** for complete breakdown.

## 🐛 Common Issues

### "Session not found"
- Check session ID (case-sensitive)
- Ensure server is running

### Can't connect from phone
- Both devices on same WiFi
- Check firewall (ports 3001, 5173)
- Verify IP address in `.env`

### Timer not working
- Check browser console for errors
- Verify Socket.IO connection

See **CLAUDE.md** Troubleshooting section for more.

## 📚 Learning Path

**Beginner (Just want to play):**
1. README.md
2. Play the game
3. Done! 🎉

**Intermediate (Want to understand):**
1. README.md
2. BUILD_SUMMARY.md
3. PROJECT_STRUCTURE.md
4. Play the game

**Advanced (Want to develop):**
1. README.md
2. CLAUDE.md (full read)
3. PROJECT_STRUCTURE.md
4. Browse `/client/src` and `/server`
5. TESTING_CHECKLIST.md
6. Start coding!

## 🎯 Next Steps

**To Play:**
1. Run `./start-server.sh`
2. Run `./start-client.sh`
3. Open browser view
4. Join from phones
5. Have fun!

**To Develop:**
1. Read CLAUDE.md
2. Explore PROJECT_STRUCTURE.md
3. Check client/src/components
4. Make changes
5. Test with TESTING_CHECKLIST.md

**To Deploy:**
1. Test locally first
2. Set up hosting (Heroku, Railway, Vercel)
3. Update VITE_SERVER_URL
4. Deploy both client and server
5. Test on real devices

## 🆘 Need Help?

1. Check **CLAUDE.md** Troubleshooting section
2. Review **TESTING_CHECKLIST.md** for common issues
3. Look at browser console for errors
4. Check server terminal for logs

## 📜 License

This is a prototype MVP - no formal license yet.

## 🎉 Credits

Built from the Product Requirements Document in `../prd.md`.

---

**Ready to play?** → Start with **[README.md](README.md)**
**Ready to code?** → Start with **[CLAUDE.md](CLAUDE.md)**
**Just exploring?** → Start with **[BUILD_SUMMARY.md](BUILD_SUMMARY.md)**

**Have fun! 🚂🎮**
