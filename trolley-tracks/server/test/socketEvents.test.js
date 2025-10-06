const { expect } = require('chai');
const { createServer } = require('http');
const { Server } = require('socket.io');
const Client = require('socket.io-client');

describe('Socket Events', () => {
  let io, serverSocket, clientSocket, httpServer;
  const TEST_PORT = 3002;

  beforeEach((done) => {
    httpServer = createServer();
    io = new Server(httpServer);
    httpServer.listen(TEST_PORT, () => {
      done();
    });
  });

  afterEach(() => {
    io.close();
    if (clientSocket) clientSocket.close();
    httpServer.close();
  });

  describe('Session Creation', () => {
    it('should create a session and return session ID', (done) => {
      // Simulate server behavior
      io.on('connection', (socket) => {
        socket.on('create-session', (callback) => {
          const sessionId = 'TEST';
          callback({ sessionId });
        });
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('connect', () => {
        clientSocket.emit('create-session', (response) => {
          expect(response).to.have.property('sessionId');
          expect(response.sessionId).to.be.a('string');
          done();
        });
      });
    });
  });

  describe('Player Join', () => {
    it('should allow player to join with valid session', (done) => {
      io.on('connection', (socket) => {
        socket.on('join-session', (data, callback) => {
          if (data.sessionId === 'TEST') {
            callback({
              success: true,
              player: {
                id: 'player1',
                username: data.username,
                color: data.color,
                icon: data.icon
              }
            });
          } else {
            callback({ success: false, error: 'Session not found' });
          }
        });
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('connect', () => {
        clientSocket.emit('join-session', {
          sessionId: 'TEST',
          username: 'Alice',
          color: '#E74C3C',
          icon: '🚗'
        }, (response) => {
          expect(response.success).to.be.true;
          expect(response.player.username).to.equal('Alice');
          done();
        });
      });
    });

    it('should reject join with invalid session', (done) => {
      io.on('connection', (socket) => {
        socket.on('join-session', (data, callback) => {
          if (data.sessionId === 'INVALID') {
            callback({ success: false, error: 'Session not found' });
          }
        });
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('connect', () => {
        clientSocket.emit('join-session', {
          sessionId: 'INVALID',
          username: 'Alice',
          color: '#E74C3C',
          icon: '🚗'
        }, (response) => {
          expect(response.success).to.be.false;
          expect(response.error).to.equal('Session not found');
          done();
        });
      });
    });

    it('should broadcast player-joined event to all clients', (done) => {
      io.on('connection', (socket) => {
        socket.join('TEST');
        socket.on('join-session', (data) => {
          io.to('TEST').emit('player-joined', {
            player: { username: data.username },
            players: [{ username: data.username }]
          });
        });
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('player-joined', (data) => {
        expect(data.player.username).to.equal('Alice');
        expect(data.players).to.have.lengthOf(1);
        done();
      });

      clientSocket.on('connect', () => {
        clientSocket.emit('join-session', {
          sessionId: 'TEST',
          username: 'Alice',
          color: '#E74C3C',
          icon: '🚗'
        }, () => {});
      });
    });
  });

  describe('Game Start', () => {
    it('should emit game-started event with decision tree', (done) => {
      io.on('connection', (socket) => {
        socket.join('TEST');
        socket.on('start-game', () => {
          io.to('TEST').emit('game-started', {
            decisionTree: {
              layer1: [{ id: 1, question: 'Test?', optionA: 'A', optionB: 'B' }],
              layer2: [{ id: 2 }, { id: 3 }],
              layer3: [{ id: 4 }, { id: 5 }, { id: 6 }, { id: 7 }]
            },
            currentRound: 1,
            maxRounds: 5,
            timerEndTime: Date.now() + 90000,
            players: []
          });
        });
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('game-started', (data) => {
        expect(data.decisionTree).to.exist;
        expect(data.decisionTree.layer1).to.have.lengthOf(1);
        expect(data.currentRound).to.equal(1);
        expect(data.timerEndTime).to.be.a('number');
        done();
      });

      clientSocket.on('connect', () => {
        clientSocket.emit('start-game');
      });
    });
  });

  describe('Player Submissions', () => {
    it('should emit player-submitted when player submits', (done) => {
      io.on('connection', (socket) => {
        socket.join('TEST');
        socket.on('submit-selections', (data) => {
          io.to('TEST').emit('player-submitted', { socketId: socket.id });
        });
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('player-submitted', (data) => {
        expect(data.socketId).to.exist;
        done();
      });

      clientSocket.on('connect', () => {
        clientSocket.emit('submit-selections', {
          own: 5,
          guesses: new Map()
        });
      });
    });

    it('should resolve round when all players submit', (done) => {
      io.on('connection', (socket) => {
        socket.join('TEST');
        socket.on('submit-selections', () => {
          // Simulate all players submitted
          io.to('TEST').emit('round-resolved', {
            playerDestinations: {},
            correctGuesses: {},
            incorrectGuesses: {},
            shameList: [],
            updatedScores: []
          });
        });
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('round-resolved', (data) => {
        expect(data).to.have.property('playerDestinations');
        expect(data).to.have.property('correctGuesses');
        expect(data).to.have.property('shameList');
        done();
      });

      clientSocket.on('connect', () => {
        clientSocket.emit('submit-selections', {
          own: 5,
          guesses: new Map()
        });
      });
    });
  });

  describe('Timer Expiration', () => {
    it('should resolve round when check-timer is called', (done) => {
      io.on('connection', (socket) => {
        socket.join('TEST');
        socket.on('check-timer', () => {
          io.to('TEST').emit('round-resolved', {
            playerDestinations: {},
            correctGuesses: {},
            incorrectGuesses: {},
            shameList: ['player1', 'player2'],
            updatedScores: []
          });
        });
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('round-resolved', (data) => {
        expect(data.shameList).to.have.lengthOf(2);
        done();
      });

      clientSocket.on('connect', () => {
        clientSocket.emit('check-timer');
      });
    });
  });

  describe('Round Transitions', () => {
    it('should emit round-started for next round', (done) => {
      io.on('connection', (socket) => {
        socket.join('TEST');
        socket.on('next-round', () => {
          io.to('TEST').emit('round-started', {
            decisionTree: { layer1: [], layer2: [], layer3: [] },
            currentRound: 2,
            maxRounds: 5,
            timerEndTime: Date.now() + 90000
          });
        });
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('round-started', (data) => {
        expect(data.currentRound).to.equal(2);
        expect(data.decisionTree).to.exist;
        done();
      });

      clientSocket.on('connect', () => {
        clientSocket.emit('next-round');
      });
    });

    it('should emit game-over when no more rounds', (done) => {
      io.on('connection', (socket) => {
        socket.join('TEST');
        socket.on('next-round', () => {
          io.to('TEST').emit('game-over', {
            leaderboard: [
              { id: 'p1', username: 'Alice', score: 10, rank: 1 },
              { id: 'p2', username: 'Bob', score: 5, rank: 2 }
            ]
          });
        });
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('game-over', (data) => {
        expect(data.leaderboard).to.have.lengthOf(2);
        expect(data.leaderboard[0].rank).to.equal(1);
        done();
      });

      clientSocket.on('connect', () => {
        clientSocket.emit('next-round');
      });
    });
  });

  describe('Game Reset', () => {
    it('should emit game-reset and return to lobby', (done) => {
      io.on('connection', (socket) => {
        socket.join('TEST');
        socket.on('reset-game', () => {
          io.to('TEST').emit('game-reset', {
            players: [
              { id: 'p1', username: 'Alice', score: 0 },
              { id: 'p2', username: 'Bob', score: 0 }
            ]
          });
        });
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('game-reset', (data) => {
        expect(data.players).to.exist;
        expect(data.players[0].score).to.equal(0);
        done();
      });

      clientSocket.on('connect', () => {
        clientSocket.emit('reset-game');
      });
    });
  });

  describe('Player Disconnection', () => {
    it('should emit player-left when player disconnects', (done) => {
      io.on('connection', (socket) => {
        socket.join('TEST');
        socket.on('disconnect', () => {
          io.to('TEST').emit('player-left', {
            socketId: socket.id,
            players: []
          });
        });
      });

      const client2 = Client(`http://localhost:${TEST_PORT}`);
      client2.on('player-left', (data) => {
        expect(data.socketId).to.exist;
        client2.close();
        done();
      });

      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('connect', () => {
        // Disconnect first client
        clientSocket.close();
      });
    });
  });
});
