import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { SERVER_URL } from './constants';
import BrowserView from './components/BrowserView';
import MobileView from './components/MobileView';
import './App.css';

function App() {
  const [socket, setSocket] = useState(null);
  const [viewMode, setViewMode] = useState(null); // 'browser' or 'mobile'

  useEffect(() => {
    const newSocket = io(SERVER_URL);
    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    // Detect if running on mobile
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    // Check URL params for override
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');

    if (mode === 'browser' || mode === 'mobile') {
      setViewMode(mode);
    } else if (isMobile) {
      setViewMode('mobile');
    } else {
      // Default to browser view on desktop
      setViewMode('browser');
    }
  }, []);

  if (!socket || !viewMode) {
    return <div className="loading">Connecting...</div>;
  }

  return (
    <div className="App">
      {viewMode === 'browser' ? (
        <BrowserView socket={socket} />
      ) : (
        <MobileView socket={socket} />
      )}
    </div>
  );
}

export default App;
