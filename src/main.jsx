import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App, { ROLES } from './App.jsx'
import { runLocalMigration } from './storage.js'
import { migrateTrackerData, CITY_STATUS_KEY } from './migrate.js'
import LocationHub from './LocationHub.jsx'

// Move saved statuses and added roles onto the built-in city roles first.
runLocalMigration(ROLES, migrateTrackerData, CITY_STATUS_KEY)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App>
      <LocationHub />
    </App>
  </StrictMode>,
)
