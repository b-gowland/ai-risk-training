import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Study from './Study.jsx';
import '../src/index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Study />
  </StrictMode>
);
