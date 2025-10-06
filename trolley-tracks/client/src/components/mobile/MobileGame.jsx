import { useState } from 'react';
import './MobileGame.css';

function MobileGame({ socket, player, players, decisionTree, currentRound, maxRounds, onSubmit }) {
  const [currentStep, setCurrentStep] = useState(0); // 0 = own station, 1+ = other players
  const [ownStation, setOwnStation] = useState(null);
  const [guesses, setGuesses] = useState(new Map());

  const otherPlayers = players.filter(p => p.id !== player.id);
  const totalSteps = 1 + otherPlayers.length;

  const handleSelectStation = (station) => {
    if (currentStep === 0) {
      // Selecting own station
      setOwnStation(station);
      if (otherPlayers.length === 0) {
        // Solo player (shouldn't happen but handle it)
        submitSelections(station, new Map());
      } else {
        setCurrentStep(1);
      }
    } else {
      // Guessing other player's station
      const targetPlayer = otherPlayers[currentStep - 1];
      const newGuesses = new Map(guesses);
      newGuesses.set(targetPlayer.id, station);
      setGuesses(newGuesses);

      if (currentStep < totalSteps - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        // All selections complete
        submitSelections(ownStation, newGuesses);
      }
    }
  };

  const submitSelections = (own, playerGuesses) => {
    // Convert Map to plain object for Socket.IO transmission
    const guessesObject = Object.fromEntries(playerGuesses);

    socket.emit('submit-selections', {
      own,
      guesses: guessesObject
    });
    onSubmit();
  };

  const getCurrentPrompt = () => {
    if (currentStep === 0) {
      return 'Choose your station';
    } else {
      const targetPlayer = otherPlayers[currentStep - 1];
      return `Choose ${targetPlayer.username}'s station`;
    }
  };

  const getCurrentPlayerColor = () => {
    if (currentStep === 0) {
      return player.color;
    } else {
      const targetPlayer = otherPlayers[currentStep - 1];
      return targetPlayer.color;
    }
  };

  return (
    <div className="mobile-game">
      <div className="game-header">
        <div className="round-info">Round {currentRound} of {maxRounds}</div>
        <div className="step-indicator">
          Step {currentStep + 1} of {totalSteps}
        </div>
      </div>

      <div className="selection-prompt" style={{ color: getCurrentPlayerColor() }}>
        <h2>{getCurrentPrompt()}</h2>
      </div>

      <div className="station-grid">
        {[1, 2, 3, 4, 5, 6, 7, 8].map(station => (
          <button
            key={station}
            className="station-btn"
            onClick={() => handleSelectStation(station)}
          >
            Station {station}
          </button>
        ))}
      </div>

      <div className="progress-indicator">
        {Array.from({ length: totalSteps }).map((_, idx) => (
          <div
            key={idx}
            className={`progress-dot ${idx < currentStep ? 'completed' : idx === currentStep ? 'active' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}

export default MobileGame;
