import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AppProvider, useApp } from './AppContext'
import { Shell } from './Shell'
import { HomePage } from '../features/HomePage'
import { CalendarPage } from '../features/CalendarPage'
import { SportsPage } from '../features/SportsPage'
import { EntertainmentPage } from '../features/EntertainmentPage'
import { SettingsPage } from '../features/SettingsPage'
import { applyThemeToDOM } from '../lib/theme'
import { ToastProvider } from '../components/Toast'

function ThemedRoutes() {
  const { data } = useApp()

  useEffect(() => {
    applyThemeToDOM(data.settings)
  }, [data.settings.theme, data.settings.colorMode, data.settings.solidColor, data.settings.dynamicTheme])

  return (
    <Routes>
      <Route element={<Shell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/sports" element={<SportsPage />} />
        <Route path="/entertainment" element={<EntertainmentPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  )
}

export function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <ThemedRoutes />
      </ToastProvider>
    </AppProvider>
  )
}
