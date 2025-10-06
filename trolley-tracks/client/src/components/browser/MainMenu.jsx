import './MainMenu.css';

function MainMenu({ sessionId, players }) {
  return (
    <div className="main-menu">
      <div className="conductor-office">
        <h1>Trolley Tracks</h1>

        <div className="chalkboard">
          <h2>Join at:</h2>
          <div className="url">{window.location.origin}</div>
          <h2>Session ID:</h2>
          <div className="session-id">{sessionId}</div>
        </div>

        <div className="departure-board">
          <h3>Players:</h3>
          {players.length === 0 ? (
            <p className="waiting">Waiting for players to join...</p>
          ) : (
            <div className="player-list">
              {players.map(player => (
                <div key={player.id} className="player-item">
                  <span className="player-icon" style={{ color: player.color }}>
                    {player.icon}
                  </span>
                  <span className="player-name">{player.username}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="instructions">
          <p>Any player can press "Begin Game" on their phone to start!</p>
          <p className="note">(Need at least 2 players)</p>
        </div>
      </div>
    </div>
  );
}

export default MainMenu;
