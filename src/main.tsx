import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import './styles/index.css';

// PWA theme color mirrors --peach-500; meta tags cannot read CSS variables,
// so set it at runtime instead of duplicating a hex literal in index.html.
const themeMeta = document.createElement('meta');
themeMeta.name = 'theme-color';
themeMeta.content =
  getComputedStyle(document.documentElement).getPropertyValue('--peach-500').trim() || '#FF8A5B';
document.head.appendChild(themeMeta);

// App-wide night mode must apply before first paint (no light flash)
try {
  document.documentElement.dataset.theme =
    localStorage.getItem('bobby.appTheme') === 'night' ? 'night' : 'light';
} catch {
  /* storage unavailable: default light */
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
