import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { LandscapeGate } from './components/LandscapeGate'
import './style.css'
import { assetUrl } from './assets'

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <LandscapeGate>
      <App />
    </LandscapeGate>
  </StrictMode>,
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(assetUrl('sw.js')).catch((error) => {
      console.warn('Unable to register the Starcrest Dragons service worker.', error)
    })
  })
}
