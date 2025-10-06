import './MobileLobby.css';

function MobileLobby({ players, onStartGame }) {
  const canStart = players.length >= 2;

  return (
    <div className="mobile-lobby">
      <h1>Waiting for Players</h1>

      <div className="player-list">
        {players.map(player => (
          <div key={player.id} className="lobby-player">
            <span className="player-icon" style={{ color: player.color }}>
              {player.icon}
            </span>
            <span className="player-name">{player.username}</span>
          </div>
        ))}
      </div>

      <div className="lobby-info">
        <p>{players.length} player{players.length !== 1 ? 's' : ''} joined</p>
        {!canStart && <p className="warning">Need at least 2 players to start</p>}
      </div>

      <button
        onClick={onStartGame}
        disabled={!canStart}
        className="begin-game-btn"
      >
        Begin Game
      </button>
    </div>
  );
}

export default MobileLobby;
