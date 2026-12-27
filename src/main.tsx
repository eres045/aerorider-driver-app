import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { DriverAuthProvider } from './context/DriverAuthContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DriverAuthProvider>
      <App />
    </DriverAuthProvider>
  </StrictMode>
);
