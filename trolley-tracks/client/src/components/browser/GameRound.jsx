import { useState, useEffect } from 'react';
import './GameRound.css';

function GameRound({ players, currentRound, maxRounds, decisionTree, timerEndTime, roundResults, gameState, socket }) {
  const [timeRemaining, setTimeRemaining] = useState(90);
  const [animationStage, setAnimationStage] = useState('waiting'); // waiting, shame, revealing, complete
  const [nextRoundCountdown, setNextRoundCountdown] = useState(5);

  useEffect(() => {
    if (!timerEndTime || gameState !== 'PLAYING') return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((timerEndTime - Date.now()) / 1000));
      setTimeRemaining(remaining);

      if (remaining === 0) {
        clearInterval(interval);
        socket.emit('check-timer');
      }
    }, 100);

    return () => clearInterval(interval);
  }, [timerEndTime, gameState, socket]);

  useEffect(() => {
    if (gameState === 'ROUND_REVEAL' && roundResults) {
      // Start animation sequence
      setAnimationStage('shame');
      const shameDelay = roundResults.shameList.length > 0 ? 3000 : 0;

      setTimeout(() => {
        setAnimationStage('revealing');
        // Start 5-second countdown to next round
        setNextRoundCountdown(5);
      }, shameDelay);
    }
  }, [gameState, roundResults]);

  useEffect(() => {
    if (animationStage === 'revealing' && nextRoundCountdown > 0) {
      const timer = setTimeout(() => {
        setNextRoundCountdown(nextRoundCountdown - 1);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (animationStage === 'revealing' && nextRoundCountdown === 0) {
      // Automatically trigger next round
      socket.emit('next-round');
      setAnimationStage('waiting');
    }
  }, [animationStage, nextRoundCountdown, socket]);

  if (!decisionTree) {
    return <div className="loading">Loading round...</div>;
  }

  return (
    <div className="game-round">
      {/* Score Header */}
      <div className="score-header">
        <div className="round-info">
          Round {currentRound} of {maxRounds}
        </div>
        <div className="players-scores">
          {players.map(player => (
            <div key={player.id} className="player-score">
              <span style={{ color: player.color }}>{player.icon}</span>
              <span className="name">{player.username}</span>
              <span className="score">{player.score}</span>
            </div>
          ))}
        </div>
        {gameState === 'PLAYING' && (
          <div className="timer">Time: {timeRemaining}s</div>
        )}
      </div>

      {/* Track Network */}
      <div className="track-network">
        {/* Layer 1 */}
        <div className="layer layer-1">
          {decisionTree.layer1.map((decision, idx) => (
            <div key={`l1-${idx}`} className="decision-node">
              <div className="question">{decision.question}</div>
              <div className="options">
                <div className="option option-a">{decision.optionA}</div>
                <div className="option option-b">{decision.optionB}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Layer 2 */}
        <div className="layer layer-2">
          {decisionTree.layer2.map((decision, idx) => (
            <div key={`l2-${idx}`} className="decision-node">
              <div className="question">{decision.question}</div>
              <div className="options">
                <div className="option option-a">{decision.optionA}</div>
                <div className="option option-b">{decision.optionB}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Layer 3 */}
        <div className="layer layer-3">
          {decisionTree.layer3.map((decision, idx) => (
            <div key={`l3-${idx}`} className="decision-node">
              <div className="question">{decision.question}</div>
              <div className="options">
                <div className="option option-a">{decision.optionA}</div>
                <div className="option option-b">{decision.optionB}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Stations */}
        <div className="stations">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(station => (
            <div key={station} className="station">
              <div className="station-number">{station}</div>
              <div className="station-players">
                {roundResults && animationStage === 'revealing' && (
                  Object.entries(roundResults.playerDestinations).map(([playerId, dest]) => {
                    if (dest === station) {
                      const player = players.find(p => p.id === playerId);
                      return player ? (
                        <div key={playerId} className="arrived-player" style={{ color: player.color }}>
                          {player.icon} {player.username}
                        </div>
                      ) : null;
                    }
                    return null;
                  })
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Shame List */}
      {animationStage === 'shame' && roundResults && roundResults.shameList.length > 0 && (
        <div className="shame-overlay">
          <h2>Didn't finish in time!</h2>
          <div className="shame-list">
            {roundResults.shameList.map(playerId => {
              const player = players.find(p => p.id === playerId);
              return player ? (
                <div key={playerId} className="shamed-player">
                  <span style={{ color: player.color }}>{player.icon}</span> {player.username}
                </div>
              ) : null;
            })}
          </div>
        </div>
      )}

      {/* Next Round Countdown */}
      {animationStage === 'revealing' && (
        <div className="next-round-container">
          <div className="next-round-countdown">
            Next round starting in {nextRoundCountdown}...
          </div>
        </div>
      )}
    </div>
  );
}

export default GameRound;
