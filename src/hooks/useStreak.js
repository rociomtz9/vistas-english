import { useEffect, useState } from 'react'
import { getStreak } from '../services/streak'

/** Racha actual, reactiva a cambios locales y de sync. */
export function useStreak() {
  const [streak, setStreak] = useState(getStreak)

  useEffect(() => {
    const refresh = () => setStreak(getStreak())
    window.addEventListener('vistas:streak', refresh)
    return () => window.removeEventListener('vistas:streak', refresh)
  }, [])

  return streak
}
