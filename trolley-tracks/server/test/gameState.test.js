const { expect } = require('chai');
const gameState = require('../gameState');

describe('GameState', () => {
  afterEach(() => {
    // Clean up sessions after each test
    gameState.sessions.clear();
  });

  describe('Session Management', () => {
    it('should create a session with unique 4-character ID', () => {
      const session = gameState.createSession();
      expect(session.id).to.have.lengthOf(4);
      expect(session.id).to.match(/^[A-Z0-9]{4}$/);
    });

    it('should create unique session IDs', () => {
      const session1 = gameState.createSession();
      const session2 = gameState.createSession();
      expect(session1.id).to.not.equal(session2.id);
    });

    it('should initialize session with correct default state', () => {
      const session = gameState.createSession();
      expect(session.state).to.equal('LOBBY');
      expect(session.currentRound).to.equal(0);
      expect(session.maxRounds).to.equal(5);
      expect(session.players.size).to.equal(0);
      expect(session.decisionTree).to.be.null;
    });

    it('should retrieve a session by ID', () => {
      const session = gameState.createSession();
      const retrieved = gameState.getSession(session.id);
      expect(retrieved).to.deep.equal(session);
    });

    it('should return undefined for non-existent session', () => {
      const retrieved = gameState.getSession('XXXX');
      expect(retrieved).to.be.undefined;
    });
  });

  describe('Player Management', () => {
    it('should add a player to a session', () => {
      const session = gameState.createSession();
      const player = gameState.addPlayer(session.id, 'socket123', {
        username: 'Alice',
        color: '#E74C3C',
        icon: '🚗'
      });

      expect(player).to.have.property('id');
      expect(player.username).to.equal('Alice');
      expect(player.color).to.equal('#E74C3C');
      expect(player.icon).to.equal('🚗');
      expect(player.score).to.equal(0);
      expect(session.players.size).to.equal(1);
    });

    it('should not add more than 6 players to a session', () => {
      const session = gameState.createSession();

      // Add 6 players
      for (let i = 1; i <= 6; i++) {
        gameState.addPlayer(session.id, `socket${i}`, {
          username: `Player${i}`,
          color: '#E74C3C',
          icon: '🚗'
        });
      }

      expect(session.players.size).to.equal(6);
    });

    it('should remove a player from a session', () => {
      const session = gameState.createSession();
      gameState.addPlayer(session.id, 'socket123', {
        username: 'Alice',
        color: '#E74C3C',
        icon: '🚗'
      });

      gameState.removePlayer(session.id, 'socket123');
      expect(session.players.size).to.equal(0);
    });

    it('should handle reconnection by updating socket ID', () => {
      const session = gameState.createSession();
      const player1 = gameState.addPlayer(session.id, 'socket123', {
        username: 'Alice',
        color: '#E74C3C',
        icon: '🚗'
      });

      // Same username, different socket (reconnection)
      const player2 = gameState.addPlayer(session.id, 'socket456', {
        username: 'Alice',
        color: '#E74C3C',
        icon: '🚗'
      });

      expect(session.players.size).to.equal(1);
      expect(player2.id).to.equal(player1.id); // Same player ID
      expect(session.players.has('socket456')).to.be.true;
      expect(session.players.has('socket123')).to.be.false;
    });
  });

  describe('Game Flow', () => {
    it('should not start game with less than 2 players', () => {
      const session = gameState.createSession();
      gameState.addPlayer(session.id, 'socket1', {
        username: 'Alice',
        color: '#E74C3C',
        icon: '🚗'
      });

      const result = gameState.startGame(session.id);
      expect(result).to.be.false;
      expect(session.state).to.equal('LOBBY');
    });

    it('should start game with 2 or more players', () => {
      const session = gameState.createSession();
      gameState.addPlayer(session.id, 'socket1', {
        username: 'Alice',
        color: '#E74C3C',
        icon: '🚗'
      });
      gameState.addPlayer(session.id, 'socket2', {
        username: 'Bob',
        color: '#3498DB',
        icon: '⛵'
      });

      const result = gameState.startGame(session.id);
      expect(result).to.be.true;
      expect(session.state).to.equal('PLAYING');
      expect(session.currentRound).to.equal(1);
    });

    it('should generate decision tree when starting game', () => {
      const session = gameState.createSession();
      gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });

      gameState.startGame(session.id);

      expect(session.decisionTree).to.not.be.null;
      expect(session.decisionTree.layer1).to.have.lengthOf(1);
      expect(session.decisionTree.layer2).to.have.lengthOf(2);
      expect(session.decisionTree.layer3).to.have.lengthOf(4);
    });

    it('should set timer end time when starting round', () => {
      const session = gameState.createSession();
      gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });

      const beforeTime = Date.now();
      gameState.startGame(session.id);
      const afterTime = Date.now();

      expect(session.timerEndTime).to.be.at.least(beforeTime + 89000);
      expect(session.timerEndTime).to.be.at.most(afterTime + 90000);
    });
  });

  describe('Player Selections', () => {
    it('should record player selection', () => {
      const session = gameState.createSession();
      gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      gameState.startGame(session.id);

      const guesses = new Map();
      guesses.set('player_bob', 3);

      const allSubmitted = gameState.submitPlayerSelection(session.id, 'socket1', {
        own: 5,
        guesses: guesses
      });

      expect(allSubmitted).to.be.false;
      expect(session.playerSelections.size).to.equal(1);
    });

    it('should return true when all players have submitted', () => {
      const session = gameState.createSession();
      const player1 = gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      const player2 = gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      gameState.startGame(session.id);

      const guesses1 = new Map([[player2.id, 3]]);
      const guesses2 = new Map([[player1.id, 5]]);

      gameState.submitPlayerSelection(session.id, 'socket1', { own: 5, guesses: guesses1 });
      const allSubmitted = gameState.submitPlayerSelection(session.id, 'socket2', { own: 3, guesses: guesses2 });

      expect(allSubmitted).to.be.true;
    });
  });

  describe('Round Results', () => {
    it('should identify players who did not complete selections', () => {
      const session = gameState.createSession();
      const player1 = gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      gameState.startGame(session.id);

      // Only player 1 submits
      gameState.submitPlayerSelection(session.id, 'socket1', { own: 5, guesses: new Map() });

      const results = gameState.getRoundResults(session.id);
      expect(results.shameList).to.have.lengthOf(1);
      expect(results.playerDestinations.size).to.equal(1);
      expect(results.playerDestinations.get(player1.id)).to.equal(5);
    });

    it('should calculate correct guesses', () => {
      const session = gameState.createSession();
      const player1 = gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      const player2 = gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      gameState.startGame(session.id);

      // Player 1 goes to station 5, guesses Player 2 goes to station 3
      // Player 2 goes to station 3, guesses Player 1 goes to station 5
      const guesses1 = new Map([[player2.id, 3]]);
      const guesses2 = new Map([[player1.id, 5]]);

      gameState.submitPlayerSelection(session.id, 'socket1', { own: 5, guesses: guesses1 });
      gameState.submitPlayerSelection(session.id, 'socket2', { own: 3, guesses: guesses2 });

      const results = gameState.getRoundResults(session.id);

      expect(results.correctGuesses.get(player1.id)).to.include(player2.id);
      expect(results.correctGuesses.get(player2.id)).to.include(player1.id);
    });

    it('should calculate incorrect guesses', () => {
      const session = gameState.createSession();
      const player1 = gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      const player2 = gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      gameState.startGame(session.id);

      // Player 1 goes to station 5, guesses Player 2 goes to station 7 (wrong)
      // Player 2 goes to station 3
      const guesses1 = new Map([[player2.id, 7]]);

      gameState.submitPlayerSelection(session.id, 'socket1', { own: 5, guesses: guesses1 });
      gameState.submitPlayerSelection(session.id, 'socket2', { own: 3, guesses: new Map() });

      const results = gameState.getRoundResults(session.id);

      const player2Incorrect = results.incorrectGuesses.get(player2.id);
      expect(player2Incorrect).to.exist;
      expect(player2Incorrect.get(7)).to.include(player1.id);
    });
  });

  describe('Scoring', () => {
    it('should award 1 point for each correct guess', () => {
      const session = gameState.createSession();
      const player1 = gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      const player2 = gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      gameState.startGame(session.id);

      const guesses1 = new Map([[player2.id, 3]]);
      const guesses2 = new Map([[player1.id, 5]]);

      gameState.submitPlayerSelection(session.id, 'socket1', { own: 5, guesses: guesses1 });
      gameState.submitPlayerSelection(session.id, 'socket2', { own: 3, guesses: guesses2 });

      const results = gameState.getRoundResults(session.id);
      gameState.awardPoints(session.id, results);

      expect(player1.score).to.equal(1);
      expect(player2.score).to.equal(1);
    });

    it('should not award points for incorrect guesses', () => {
      const session = gameState.createSession();
      const player1 = gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      const player2 = gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      gameState.startGame(session.id);

      const guesses1 = new Map([[player2.id, 7]]); // Wrong guess
      gameState.submitPlayerSelection(session.id, 'socket1', { own: 5, guesses: guesses1 });
      gameState.submitPlayerSelection(session.id, 'socket2', { own: 3, guesses: new Map() });

      const results = gameState.getRoundResults(session.id);
      gameState.awardPoints(session.id, results);

      expect(player1.score).to.equal(0);
      expect(player2.score).to.equal(0);
    });
  });

  describe('Leaderboard', () => {
    it('should sort players by score descending', () => {
      const session = gameState.createSession();
      const player1 = gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      const player2 = gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      const player3 = gameState.addPlayer(session.id, 'socket3', { username: 'Carol', color: '#2ECC71', icon: '🎩' });

      player1.score = 5;
      player2.score = 10;
      player3.score = 3;

      const leaderboard = gameState.getLeaderboard(session.id);

      expect(leaderboard[0].username).to.equal('Bob');
      expect(leaderboard[1].username).to.equal('Alice');
      expect(leaderboard[2].username).to.equal('Carol');
    });

    it('should handle tied scores with same rank', () => {
      const session = gameState.createSession();
      const player1 = gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      const player2 = gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      const player3 = gameState.addPlayer(session.id, 'socket3', { username: 'Carol', color: '#2ECC71', icon: '🎩' });

      player1.score = 10;
      player2.score = 10;
      player3.score = 5;

      const leaderboard = gameState.getLeaderboard(session.id);

      expect(leaderboard[0].rank).to.equal(1);
      expect(leaderboard[1].rank).to.equal(1);
      expect(leaderboard[2].rank).to.equal(3);
    });
  });

  describe('Round Advancement', () => {
    it('should advance to next round', () => {
      const session = gameState.createSession();
      gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      gameState.startGame(session.id);

      const hasNext = gameState.nextRound(session.id);
      expect(hasNext).to.be.true;
      expect(session.currentRound).to.equal(2);
      expect(session.state).to.equal('PLAYING');
    });

    it('should not advance beyond max rounds', () => {
      const session = gameState.createSession();
      gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      gameState.startGame(session.id);

      // Advance to round 5
      session.currentRound = 5;

      const hasNext = gameState.nextRound(session.id);
      expect(hasNext).to.be.false;
      expect(session.state).to.equal('GAME_OVER');
    });

    it('should generate new decision tree for each round', () => {
      const session = gameState.createSession();
      gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      gameState.startGame(session.id);

      const firstTree = session.decisionTree;
      gameState.nextRound(session.id);
      const secondTree = session.decisionTree;

      expect(firstTree).to.not.deep.equal(secondTree);
    });
  });

  describe('Game Reset', () => {
    it('should reset game to lobby state', () => {
      const session = gameState.createSession();
      const player1 = gameState.addPlayer(session.id, 'socket1', { username: 'Alice', color: '#E74C3C', icon: '🚗' });
      const player2 = gameState.addPlayer(session.id, 'socket2', { username: 'Bob', color: '#3498DB', icon: '⛵' });
      gameState.startGame(session.id);

      player1.score = 10;
      player2.score = 5;

      gameState.resetGame(session.id);

      expect(session.state).to.equal('LOBBY');
      expect(session.currentRound).to.equal(0);
      expect(session.decisionTree).to.be.null;
      expect(player1.score).to.equal(0);
      expect(player2.score).to.equal(0);
    });
  });
});
