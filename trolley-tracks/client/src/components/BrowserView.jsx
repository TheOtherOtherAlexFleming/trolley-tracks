import { useState, useEffect } from 'react';
import MainMenu from './browser/MainMenu';
import GameRound from './browser/GameRound';
import Leaderboard from './browser/Leaderboard';

function BrowserView({ socket }) {
  const [sessionId, setSessionId] = useState(null);
  const [gameState, setGameState] = useState('LOBBY'); // LOBBY, PLAYING, ROUND_REVEAL, GAME_OVER
  const [players, setPlayers] = useState([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [maxRounds, setMaxRounds] = useState(5);
  const [decisionTree, setDecisionTree] = useState(null);
  const [timerEndTime, setTimerEndTime] = useState(null);
  const [roundResults, setRoundResults] = useState(null);

  useEffect(() => {
    // Create session on mount
    socket.emit('create-session', ({ sessionId }) => {
      setSessionId(sessionId);
    });

    // Listen for player events
    socket.on('player-joined', (data) => {
      setPlayers(data.players);
    });

    socket.on('player-left', (data) => {
      setPlayers(data.players);
    });

    socket.on('game-started', (data) => {
      setGameState('PLAYING');
      setPlayers(data.players);
      setDecisionTree(data.decisionTree);
      setCurrentRound(data.currentRound);
      setMaxRounds(data.maxRounds);
      setTimerEndTime(data.timerEndTime);
    });

    socket.on('round-resolved', (data) => {
      setGameState('ROUND_REVEAL');
      setRoundResults(data);
      // Update player scores
      setPlayers(prevPlayers =>
        prevPlayers.map(player => {
          const scoreUpdate = data.updatedScores.find(s => s.id === player.id);
          return scoreUpdate ? { ...player, score: scoreUpdate.score } : player;
        })
      );
    });

    socket.on('round-started', (data) => {
      setGameState('PLAYING');
      setDecisionTree(data.decisionTree);
      setCurrentRound(data.currentRound);
      setMaxRounds(data.maxRounds);
      setTimerEndTime(data.timerEndTime);
      setRoundResults(null);
    });

    socket.on('game-over', (data) => {
      setGameState('GAME_OVER');
      setPlayers(data.leaderboard);
    });

    socket.on('game-reset', (data) => {
      setGameState('LOBBY');
      setPlayers(data.players);
      setCurrentRound(0);
      setDecisionTree(null);
      setRoundResults(null);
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

  if (!sessionId) {
    return <div className="loading">Creating session...</div>;
  }

  return (
    <div className="browser-view">
      {gameState === 'LOBBY' && (
        <MainMenu sessionId={sessionId} players={players} />
      )}
      {(gameState === 'PLAYING' || gameState === 'ROUND_REVEAL') && (
        <GameRound
          players={players}
          currentRound={currentRound}
          maxRounds={maxRounds}
          decisionTree={decisionTree}
          timerEndTime={timerEndTime}
          roundResults={roundResults}
          gameState={gameState}
          socket={socket}
        />
      )}
      {gameState === 'GAME_OVER' && (
        <Leaderboard players={players} socket={socket} />
      )}
    </div>
  );
}

export default BrowserView;
