import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import AlbumApp from './Album';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AlbumApp />
  </StrictMode>,
);
