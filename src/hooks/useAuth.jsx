import { createContext, useContext, useEffect, useState } from 'react'
import * as authService from '../services/auth'
import {
  clearAppData,
  clearAllStorage,
  ensureCacheOwner,
} from '../services/storage'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    /*
     * Punto único donde se resuelve la sesión. La cache local se valida
     * ANTES de exponer el usuario, para que ninguna pantalla llegue a leer
     * data de otra cuenta.
     */
    const applySession = (session) => {
      if (!mounted) return
      const nextUser = session?.user ?? null

      if (nextUser) {
        ensureCacheOwner(nextUser.id)
      } else {
        // Sin sesión: la cache no tiene dueño válido.
        clearAppData()
      }

      setUser(nextUser)
      setLoading(false)
    }

    authService.getSession().then(({ session }) => applySession(session))
    const unsubscribe = authService.onAuthStateChange(applySession)

    return () => {
      mounted = false
      unsubscribe()
    }
  }, [])

  /** Cierra sesión y borra todo el storage local. */
  const logout = async () => {
    const { error } = await authService.logout()
    if (!error) clearAllStorage()
    return { error }
  }

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    signup: authService.signup,
    login: authService.login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  }
  return context
}
