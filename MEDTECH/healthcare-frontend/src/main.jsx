import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import "normalize.css";
import './index.css'; // Global reset CSS
import './App.css'; // App-specific styles
import { ModeProvider } from './contexts/ModeContext';


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ModeProvider>
      <App />
    </ModeProvider>
  </React.StrictMode>
);
