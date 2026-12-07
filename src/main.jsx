import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { DataProvider } from './context/DataContext'
import { ToastProvider } from './context/ToastContext'
import { SEED_VERSION } from './data/seedData'

const KEYS = [
  'Back2You_users',
  'Back2You_items',
  'Back2You_claims',
  'Back2You_flags',
  'Back2You_notifications',
  'Back2You_listingReports',
  'Back2You_problemReports',
  'Back2You_session',
]

try {
  if (localStorage.getItem('Back2You_seed_version') !== SEED_VERSION) {
    KEYS.forEach((k) => localStorage.removeItem(k))
    localStorage.setItem('Back2You_seed_version', SEED_VERSION)
  }
} catch {
  /* storage unavailable â€” fall back to in-memory seed */
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <AuthProvider>
        <DataProvider>
          <App />
        </DataProvider>
      </AuthProvider>
    </ToastProvider>
  </StrictMode>,
)
