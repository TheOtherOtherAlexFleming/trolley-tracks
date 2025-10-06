import { useState, useEffect } from 'react';
import MobileLogin from './mobile/MobileLogin';
import MobileLobby from './mobile/MobileLobby';
import MobileGame from './mobile/MobileGame';
import MobileLeaderboard from './mobile/MobileLeaderboard';

function MobileView({ socket }) {
  const [gameState, setGameState] = useState('LOGIN'); // LOGIN, LOBBY, PLAYING, LOCKED, GAME_OVER
  const [sessionId, setSessionId] = useState('');
  const [player, setPlayer] = useState(null);
  const [players, setPlayers] = useState([]);
  const [decisionTree, setDecisionTree] = useState(null);
  const [currentRound, setCurrentRound] = useState(0);
  const [maxRounds, setMaxRounds] = useState(5);

  useEffect(() => {
    socket.on('player-joined', (data) => {
      setPlayers(data.players);
    });

    socket.on('player-left', (data) => {
      setPlayers(data.players);
    });

    socket.on('game-started', (data) => {
      setGameState('PLAYING');
      setDecisionTree(data.decisionTree);
      setCurrentRound(data.currentRound);
      setMaxRounds(data.maxRounds);
      setPlayers(data.players);
    });

    socket.on('round-resolved', () => {
      setGameState('LOCKED');
    });

    socket.on('round-started', (data) => {
      setGameState('PLAYING');
      setDecisionTree(data.decisionTree);
      setCurrentRound(data.currentRound);
      setMaxRounds(data.maxRounds);
    });

    socket.on('game-over', (data) => {
      setGameState('GAME_OVER');
      setPlayers(data.leaderboard);
    });

    socket.on('game-reset', (data) => {
      setGameState('LOBBY');
      setPlayers(data.players);
      setCurrentRound(0);
    });

    return () => {
      socket.off('player-joined');
      socket.off('player-left');
      socket.off('game-started');
      socket.off('round-resolved');
      socket.off('round-started');
      socket.off('game-over');
      socket.off('game-reset');
    };
  }, [socket]);

  const handleLogin = (loginData) => {
    socket.emit('join-session', loginData, ({ success, player, error }) => {
      if (success) {
        setPlayer(player);
        setSessionId(loginData.sessionId);
        setGameState('LOBBY');
      } else {
        alert(error || 'Failed to join session');
      }
    });
  };

  const handleStartGame = () => {
    socket.emit('start-game');
  };

  const handleResetGame = () => {
    socket.emit('reset-game');
  };

  return (
    <div className="mobile-view">
      {gameState === 'LOGIN' && (
        <MobileLogin onLogin={handleLogin} />
      )}
      {gameState === 'LOBBY' && (
        <MobileLobby
          players={players}
          onStartGame={handleStartGame}
        />
      )}
      {gameState === 'PLAYING' && (
        <MobileGame
          socket={socket}
          player={player}
          players={players}
          decisionTree={decisionTree}
          currentRound={currentRound}
          maxRounds={maxRounds}
          onSubmit={() => setGameState('LOCKED')}
        />
      )}
      {gameState === 'LOCKED' && (
        <div className="locked-screen">
          <h2>Decisions locked!</h2>
          <p>Waiting for round to resolve...</p>
        </div>
      )}
      {gameState === 'GAME_OVER' && (
        <MobileLeaderboard
          players={players}
          onReset={handleResetGame}
        />
      )}
    </div>
  );
}

export default MobileView;
