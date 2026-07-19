import { pushLessonToRemote, pullRemoteProgress } from './progress'
import { pushStreakToRemote, pullRemoteStreak } from './streak'
import { getPending, setPending, ensureCacheOwner } from './storage'

const SYNC_INTERVAL_MS = 5 * 60 * 1000

/** Reintenta subir todo lo que quedó en la cola de pendientes. */
export async function flushPending(userId) {
  const pending = getPending()
  if (pending.length === 0) return

  const remaining = []
  for (const item of pending) {
    let error = null
    if (item.type === 'progress') {
      ;({ error } = await pushLessonToRemote(
        userId,
        item.unitId,
        item.lessonId,
        item.accuracy
      ))
    } else if (item.type === 'streak') {
      ;({ error } = await pushStreakToRemote(userId))
    }
    if (error) remaining.push(item)
  }
  setPending(remaining)
}

/** Sync completo: pendientes + pull de progreso y racha. */
export async function syncNow(userId) {
  try {
    // Salvaguarda: nunca subir a Supabase cache que sea de otra cuenta.
    ensureCacheOwner(userId)
    await flushPending(userId)
    await pullRemoteProgress(userId)
    await pullRemoteStreak(userId)
  } catch {
    /* sin red: se reintenta en el próximo ciclo */
  }
}

/**
 * Arranca el sync en background: inmediato al llamar y luego cada 5 min.
 * Devuelve la función de limpieza.
 */
export function startBackgroundSync(userId) {
  syncNow(userId)
  const timer = setInterval(() => syncNow(userId), SYNC_INTERVAL_MS)
  return () => clearInterval(timer)
}
