import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

/** Protege una ruta: sin sesión → /login. */
export default function RequireAuth({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper">
        <div className="animate-pulse font-poppins text-3xl font-extrabold text-primary">
          Vistas
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  return children
}
