const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const gameState = require('./gameState');

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Store socket to session mapping
const socketToSession = new Map();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Create new session (for host)
  socket.on('create-session', (callback) => {
    const session = gameState.createSession();
    socketToSession.set(socket.id, session.id);
    socket.join(session.id);
    console.log('Session created:', session.id);
    callback({ sessionId: session.id });
  });

  // Join session (for players)
  socket.on('join-session', (data, callback) => {
    const { sessionId, username, color, icon } = data;
    const session = gameState.getSession(sessionId);

    if (!session) {
      callback({ success: false, error: 'Session not found' });
      return;
    }

    if (session.players.size >= 6) {
      callback({ success: false, error: 'Session is full' });
      return;
    }

    const player = gameState.addPlayer(sessionId, socket.id, { username, color, icon });
    socketToSession.set(socket.id, sessionId);
    socket.join(sessionId);

    // Notify all clients in session about new player
    io.to(sessionId).emit('player-joined', {
      player: {
        id: player.id,
        username: player.username,
        color: player.color,
        icon: player.icon,
        score: player.score
      },
      players: Array.from(session.players.values()).map(p => ({
        id: p.id,
        username: p.username,
        color: p.color,
        icon: p.icon,
        score: p.score
      }))
    });

    callback({ success: true, player });
  });

  // Start game
  socket.on('start-game', () => {
    const sessionId = socketToSession.get(socket.id);
    if (!sessionId) return;

    const success = gameState.startGame(sessionId);
    if (success) {
      const session = gameState.getSession(sessionId);
      io.to(sessionId).emit('game-started', {
        decisionTree: session.decisionTree,
        currentRound: session.currentRound,
        maxRounds: session.maxRounds,
        timerEndTime: session.timerEndTime,
        players: Array.from(session.players.values()).map(p => ({
          id: p.id,
          username: p.username,
          color: p.color,
          icon: p.icon,
          score: p.score
        }))
      });
    }
  });

  // Submit selections
  socket.on('submit-selections', (data) => {
    const sessionId = socketToSession.get(socket.id);
    if (!sessionId) return;

    // Convert guesses object to Map (Socket.IO serializes Maps as objects)
    const selection = {
      own: data.own,
      guesses: data.guesses ? new Map(Object.entries(data.guesses)) : new Map()
    };

    const allSubmitted = gameState.submitPlayerSelection(sessionId, socket.id, selection);

    // Notify that this player submitted
    io.to(sessionId).emit('player-submitted', { socketId: socket.id });

    // If all submitted or timer expired, resolve round
    if (allSubmitted) {
      resolveRound(sessionId);
    }
  });

  // Check timer
  socket.on('check-timer', () => {
    const sessionId = socketToSession.get(socket.id);
    if (!sessionId) return;

    const session = gameState.getSession(sessionId);
    if (!session) return;

    if (Date.now() >= session.timerEndTime) {
      resolveRound(sessionId);
    }
  });

  // Request next round
  socket.on('next-round', () => {
    const sessionId = socketToSession.get(socket.id);
    if (!sessionId) return;

    const hasNextRound = gameState.nextRound(sessionId);
    const session = gameState.getSession(sessionId);

    if (hasNextRound) {
      io.to(sessionId).emit('round-started', {
        decisionTree: session.decisionTree,
        currentRound: session.currentRound,
        maxRounds: session.maxRounds,
        timerEndTime: session.timerEndTime
      });
    } else {
      const leaderboard = gameState.getLeaderboard(sessionId);
      io.to(sessionId).emit('game-over', { leaderboard });
    }
  });

  // Reset game
  socket.on('reset-game', () => {
    const sessionId = socketToSession.get(socket.id);
    if (!sessionId) return;

    gameState.resetGame(sessionId);
    const session = gameState.getSession(sessionId);

    io.to(sessionId).emit('game-reset', {
      players: Array.from(session.players.values()).map(p => ({
        id: p.id,
        username: p.username,
        color: p.color,
        icon: p.icon,
        score: p.score
      }))
    });
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    const sessionId = socketToSession.get(socket.id);
    if (sessionId) {
      gameState.removePlayer(sessionId, socket.id);
      const session = gameState.getSession(sessionId);
      if (session) {
        io.to(sessionId).emit('player-left', {
          socketId: socket.id,
          players: Array.from(session.players.values()).map(p => ({
            id: p.id,
            username: p.username,
            color: p.color,
            icon: p.icon,
            score: p.score
          }))
        });
      }
      socketToSession.delete(socket.id);
    }
  });
});

function resolveRound(sessionId) {
  const session = gameState.getSession(sessionId);
  if (!session || session.state !== 'PLAYING') return;

  // Prevent multiple resolutions
  session.state = 'ROUND_REVEAL';

  const results = gameState.getRoundResults(sessionId);
  gameState.awardPoints(sessionId, results);

  // Convert Map to object for JSON serialization
  const serializedResults = {
    playerDestinations: Object.fromEntries(results.playerDestinations),
    correctGuesses: Object.fromEntries(results.correctGuesses),
    incorrectGuesses: Object.fromEntries(
      Array.from(results.incorrectGuesses.entries()).map(([playerId, stationMap]) => [
        playerId,
        Object.fromEntries(stationMap)
      ])
    ),
    shameList: results.shameList,
    updatedScores: Array.from(session.players.values()).map(p => ({
      id: p.id,
      score: p.score
    }))
  };

  io.to(sessionId).emit('round-resolved', serializedResults);
}

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Access from other devices using your local IP address`);
});
