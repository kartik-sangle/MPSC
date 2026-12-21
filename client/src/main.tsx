import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/anek-devanagari/400.css';
import '@fontsource/anek-devanagari/500.css';
import '@fontsource/anek-devanagari/600.css';
import '@fontsource/anek-devanagari/700.css';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
