const decisions = require('./decisions');

class GameState {
  constructor() {
    this.sessions = new Map(); // sessionId -> session object
  }

  createSession() {
    const sessionId = this.generateSessionId();
    const session = {
      id: sessionId,
      players: new Map(), // socketId -> player object
      state: 'LOBBY', // LOBBY, PLAYING, ROUND_REVEAL, GAME_OVER
      currentRound: 0,
      maxRounds: 5,
      decisionTree: null,
      timer: null,
      timerEndTime: null,
      playerSelections: new Map() // socketId -> { own: station, guesses: Map(playerId -> station) }
    };
    this.sessions.set(sessionId, session);
    return session;
  }

  generateSessionId() {
    // Generate 4-character alphanumeric code
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let id;
    do {
      id = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    } while (this.sessions.has(id));
    return id;
  }

  getSession(sessionId) {
    return this.sessions.get(sessionId);
  }

  addPlayer(sessionId, socketId, playerData) {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    // Check if player already exists (reconnection)
    for (const [sid, player] of session.players) {
      if (player.username === playerData.username) {
        // Update socket ID for reconnection
        session.players.delete(sid);
        player.socketId = socketId;
        session.players.set(socketId, player);
        return player;
      }
    }

    // New player
    const player = {
      id: this.generatePlayerId(),
      socketId,
      username: playerData.username,
      color: playerData.color,
      icon: playerData.icon,
      score: 0,
      connected: true
    };

    session.players.set(socketId, player);
    return player;
  }

  removePlayer(sessionId, socketId) {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    const player = session.players.get(socketId);
    if (player) {
      player.connected = false;
      session.players.delete(socketId);
    }
  }

  generatePlayerId() {
    return `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  startGame(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session || session.players.size < 2) return false;

    session.state = 'PLAYING';
    session.currentRound = 1;
    this.startRound(sessionId);
    return true;
  }

  startRound(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    // Generate new decision tree for this round
    session.decisionTree = this.generateDecisionTree();
    session.playerSelections = new Map();

    // Start 90-second timer
    session.timerEndTime = Date.now() + 90000;

    session.state = 'PLAYING';
  }

  generateDecisionTree() {
    // Randomly select 7 decisions to create the tree
    // Layer 1: 1 decision, Layer 2: 2 decisions, Layer 3: 4 decisions
    const shuffled = [...decisions].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 7);

    return {
      layer1: [selected[0]],
      layer2: [selected[1], selected[2]],
      layer3: [selected[3], selected[4], selected[5], selected[6]]
    };
  }

  submitPlayerSelection(sessionId, socketId, selection) {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    session.playerSelections.set(socketId, selection);

    // Check if all players have submitted
    const allSubmitted = session.players.size === session.playerSelections.size;
    return allSubmitted;
  }

  getRoundResults(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    const results = {
      playerDestinations: new Map(), // playerId -> station
      correctGuesses: new Map(), // playerId -> [guesser IDs who got it right]
      incorrectGuesses: new Map(), // playerId -> Map(station -> [guesser IDs])
      shameList: []
    };

    // Determine who didn't complete selections
    for (const [socketId, player] of session.players) {
      const selection = session.playerSelections.get(socketId);
      if (!selection || !selection.own) {
        results.shameList.push(player.id);
      } else {
        results.playerDestinations.set(player.id, selection.own);
      }
    }

    // Calculate correct and incorrect guesses
    for (const [guesserSocketId, selection] of session.playerSelections) {
      const guesser = session.players.get(guesserSocketId);
      if (!guesser || !selection.guesses) continue;

      for (const [targetPlayerId, guessedStation] of selection.guesses) {
        const actualStation = results.playerDestinations.get(targetPlayerId);
        if (actualStation === undefined) continue; // Target didn't complete

        if (guessedStation === actualStation) {
          // Correct guess
          if (!results.correctGuesses.has(targetPlayerId)) {
            results.correctGuesses.set(targetPlayerId, []);
          }
          results.correctGuesses.get(targetPlayerId).push(guesser.id);
        } else {
          // Incorrect guess
          if (!results.incorrectGuesses.has(targetPlayerId)) {
            results.incorrectGuesses.set(targetPlayerId, new Map());
          }
          const targetIncorrect = results.incorrectGuesses.get(targetPlayerId);
          if (!targetIncorrect.has(guessedStation)) {
            targetIncorrect.set(guessedStation, []);
          }
          targetIncorrect.get(guessedStation).push(guesser.id);
        }
      }
    }

    return results;
  }

  awardPoints(sessionId, results) {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    // Award 1 point for each correct guess
    for (const [targetPlayerId, guessers] of results.correctGuesses) {
      for (const guesserId of guessers) {
        // Find player by ID
        for (const player of session.players.values()) {
          if (player.id === guesserId) {
            player.score += 1;
            break;
          }
        }
      }
    }
  }

  nextRound(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    if (session.currentRound >= session.maxRounds) {
      session.state = 'GAME_OVER';
      return false;
    }

    session.currentRound += 1;
    this.startRound(sessionId);
    return true;
  }

  resetGame(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    // Reset scores
    for (const player of session.players.values()) {
      player.score = 0;
    }

    session.state = 'LOBBY';
    session.currentRound = 0;
    session.decisionTree = null;
    session.playerSelections = new Map();
  }

  getLeaderboard(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return [];

    const players = Array.from(session.players.values());
    players.sort((a, b) => b.score - a.score);

    return players.map((player, index, arr) => {
      let rank = index + 1;
      // Handle ties
      if (index > 0 && arr[index - 1].score === player.score) {
        rank = arr[index - 1].rank;
      }
      player.rank = rank;
      return player;
    });
  }
}

module.exports = new GameState();
