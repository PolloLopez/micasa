import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// v1.128 (Leandro: "quiero llevar la compu a la obra… no tengo internet"): el service worker guarda una copia de la app
// para que abra sin señal (ver public/sw.js). Solo en la versión publicada (en desarrollo molestaría con copias viejas).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}); });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
