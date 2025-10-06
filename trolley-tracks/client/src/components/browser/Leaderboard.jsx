import './Leaderboard.css';

function Leaderboard({ players }) {
  const getMedal = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '';
  };

  return (
    <div className="leaderboard">
      <div className="leaderboard-board">
        <h1>Final Standings</h1>
        <div className="standings">
          {players.map((player, index) => (
            <div key={player.id} className="standing-item">
              <span className="medal">{getMedal(player.rank || index + 1)}</span>
              <span className="rank">{player.rank || index + 1}</span>
              <span className="player-icon" style={{ color: player.color }}>
                {player.icon}
              </span>
              <span className="player-name">{player.username}</span>
              <span className="player-score">{player.score} pts</span>
            </div>
          ))}
        </div>
        <div className="instructions">
          <p>Press "Continue?" on your phone to play again!</p>
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;
