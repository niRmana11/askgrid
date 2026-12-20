import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

import App from './App.tsx'
import './index.css'

const rootEl = document.getElementById('root')!
const app = (
  <StrictMode>
    <App initialPath={window.location.pathname} />
  </StrictMode>
)

if (rootEl.firstElementChild !== null) {
  hydrateRoot(rootEl, app)
} else {
  createRoot(rootEl).render(app)
}
