import './MobileLeaderboard.css';

function MobileLeaderboard({ players, onReset }) {
  const getMedal = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '';
  };

  return (
    <div className="mobile-leaderboard">
      <h1>Game Over!</h1>

      <div className="final-standings">
        {players.map((player, index) => (
          <div key={player.id} className="standing-row">
            <span className="medal">{getMedal(player.rank || index + 1)}</span>
            <span className="rank">#{player.rank || index + 1}</span>
            <span className="player-icon" style={{ color: player.color }}>
              {player.icon}
            </span>
            <span className="player-name">{player.username}</span>
            <span className="score">{player.score}</span>
          </div>
        ))}
      </div>

      <button onClick={onReset} className="continue-btn">
        Continue?
      </button>
    </div>
  );
}

export default MobileLeaderboard;
