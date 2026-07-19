import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { startBackgroundSync } from './services/sync'
import RequireAuth from './components/common/RequireAuth'
import Home from './pages/Home'
import LoginPage from './pages/LoginPage'
import LessonPage from './pages/LessonPage'
import FlashcardsPage from './pages/FlashcardsPage'
import PerfilPage from './pages/PerfilPage'

/** Con sesión activa: sync inmediato + background cada 5 min. */
function SyncManager() {
  const { user } = useAuth()

  useEffect(() => {
    if (!user) return
    return startBackgroundSync(user.id)
  }, [user?.id])

  return null
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <SyncManager />
        <div className="mx-auto max-w-md">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={
                <RequireAuth>
                  <Home />
                </RequireAuth>
              }
            />
            <Route
              path="/leccion/:unitId/:lessonId"
              element={
                <RequireAuth>
                  <LessonPage />
                </RequireAuth>
              }
            />
            <Route
              path="/flashcards"
              element={
                <RequireAuth>
                  <FlashcardsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/flashcards/:lessonId"
              element={
                <RequireAuth>
                  <FlashcardsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/perfil"
              element={
                <RequireAuth>
                  <PerfilPage />
                </RequireAuth>
              }
            />
            <Route
              path="*"
              element={
                <RequireAuth>
                  <Home />
                </RequireAuth>
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
