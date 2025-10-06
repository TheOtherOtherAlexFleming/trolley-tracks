import { useState } from 'react';
import { COLORS, ICONS } from '../../constants';
import './MobileLogin.css';

function MobileLogin({ onLogin }) {
  const [sessionId, setSessionId] = useState('');
  const [username, setUsername] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0].value);
  const [selectedIcon, setSelectedIcon] = useState(ICONS[0].value);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!sessionId.trim() || !username.trim()) {
      alert('Please enter session ID and username');
      return;
    }
    onLogin({
      sessionId: sessionId.toUpperCase().trim(),
      username: username.trim(),
      color: selectedColor,
      icon: selectedIcon
    });
  };

  return (
    <div className="mobile-login">
      <div className="login-background">
        <h1>Trolley Tracks</h1>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Session ID</label>
            <input
              type="text"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              placeholder="Enter 4-digit code"
              maxLength={4}
              className="session-input"
            />
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Your name"
              maxLength={20}
              className="username-input"
            />
          </div>

          <div className="form-group">
            <label>Choose Color</label>
            <div className="color-selector">
              {COLORS.map(color => (
                <div
                  key={color.value}
                  className={`color-option ${selectedColor === color.value ? 'selected' : ''}`}
                  style={{ backgroundColor: color.value }}
                  onClick={() => setSelectedColor(color.value)}
                  title={color.name}
                  aria-label={color.name}
                >
                  {selectedColor === color.value && <span className="color-label">{color.name}</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Choose Icon</label>
            <div className="icon-selector">
              {ICONS.map(icon => (
                <div
                  key={icon.value}
                  className={`icon-option ${selectedIcon === icon.value ? 'selected' : ''}`}
                  onClick={() => setSelectedIcon(icon.value)}
                >
                  {icon.value}
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="start-btn">
            Start
          </button>
        </form>
      </div>
    </div>
  );
}

export default MobileLogin;
