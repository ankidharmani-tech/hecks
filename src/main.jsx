import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// No <StrictMode>: the page's effects (lamp physics, audio, scares) are set up once on mount
// and StrictMode would mount them twice in development.
createRoot(document.getElementById('root')).render(<App />);
