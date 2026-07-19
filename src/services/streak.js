import { supabase } from './supabase'
import { STORAGE_KEYS } from '../utils/constants'
import { getJSON, setJSON, addPending } from './storage'
import { toISODate, yesterdayISO } from '../utils/dates'

/*
 * Racha: cache local { current, lastActiveDate, maxStreak } con sync a la
 * tabla `streak` (una fila por usuario).
 */

const EMPTY = { current: 0, lastActiveDate: null, maxStreak: 0 }

export function getStreak() {
  return getJSON(STORAGE_KEYS.streak, EMPTY)
}

function setStreak(streak) {
  setJSON(STORAGE_KEYS.streak, streak)
  window.dispatchEvent(new Event('vistas:streak'))
}

/**
 * Registra actividad de hoy: mismo día no cambia nada; día consecutivo
 * suma 1; si se rompió la cadena, vuelve a 1.
 */
export function registerActivity(userId) {
  const today = toISODate()
  const streak = getStreak()
  if (streak.lastActiveDate === today) return streak

  const current = streak.lastActiveDate === yesterdayISO() ? streak.current + 1 : 1
  const next = {
    current,
    lastActiveDate: today,
    maxStreak: Math.max(current, streak.maxStreak),
  }
  setStreak(next)

  if (userId) {
    pushStreakToRemote(userId, next).then(({ error }) => {
      if (error) addPending({ type: 'streak' })
    })
  } else {
    addPending({ type: 'streak' })
  }

  return next
}

export async function pushStreakToRemote(userId, streak = getStreak()) {
  const { error } = await supabase.from('streak').upsert(
    {
      user_id: userId,
      current: streak.current,
      last_active_date: streak.lastActiveDate,
      max_streak: streak.maxStreak,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  )
  return { error }
}

/** Trae la racha remota y se queda con la más reciente. */
export async function pullRemoteStreak(userId) {
  const { data, error } = await supabase
    .from('streak')
    .select('current, last_active_date, max_streak')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) return { error }

  const local = getStreak()
  const remote = data
    ? {
        current: data.current,
        lastActiveDate: data.last_active_date,
        maxStreak: data.max_streak,
      }
    : null

  if (!remote || (local.lastActiveDate && local.lastActiveDate > remote.lastActiveDate)) {
    // Local va adelante: subir.
    if (local.lastActiveDate) {
      const { error: pushError } = await pushStreakToRemote(userId, local)
      if (pushError) addPending({ type: 'streak' })
    }
    return { streak: local, error: null }
  }

  const merged = {
    ...remote,
    maxStreak: Math.max(remote.maxStreak, local.maxStreak),
  }
  setStreak(merged)
  return { streak: merged, error: null }
}
