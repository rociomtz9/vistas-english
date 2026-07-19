import { supabase } from './supabase'
import { STORAGE_KEYS } from '../utils/constants'
import { getJSON, setJSON, addPending } from './storage'

/*
 * Progreso: cache en LocalStorage, forma { [unitId]: [lessonIds completadas] },
 * con sync a la tabla `progress` de Supabase (RLS por usuario).
 */

export function getProgress() {
  return getJSON(STORAGE_KEYS.progress, {})
}

function setProgress(progress) {
  setJSON(STORAGE_KEYS.progress, progress)
  window.dispatchEvent(new Event('vistas:progress'))
}

export function isLessonCompleted(progress, unitId, lessonId) {
  return (progress[unitId] ?? []).includes(lessonId)
}

/**
 * Marca una lección completada: primero local (instantáneo), luego push a
 * Supabase; si falla, queda en la cola de pendientes.
 */
export function markLessonCompleted(userId, unitId, lessonId, accuracy = null) {
  const progress = getProgress()
  const list = progress[unitId] ?? []
  if (!list.includes(lessonId)) {
    progress[unitId] = [...list, lessonId]
    setProgress(progress)
  }

  if (userId) {
    pushLessonToRemote(userId, unitId, lessonId, accuracy).then(({ error }) => {
      if (error) {
        addPending({ type: 'progress', unitId, lessonId, accuracy })
      }
    })
  } else {
    addPending({ type: 'progress', unitId, lessonId, accuracy })
  }

  return progress
}

export async function pushLessonToRemote(userId, unitId, lessonId, accuracy) {
  const { error } = await supabase.from('progress').upsert(
    {
      user_id: userId,
      unit_id: unitId,
      lesson_id: lessonId,
      accuracy,
      completed: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,unit_id,lesson_id' }
  )
  return { error }
}

/**
 * Trae el progreso remoto, lo une con el local (unión de completadas) y
 * sube las lecciones que solo existían en local.
 */
export async function pullRemoteProgress(userId) {
  const { data, error } = await supabase
    .from('progress')
    .select('unit_id, lesson_id')
    .eq('user_id', userId)
    .eq('completed', true)

  if (error) return { error }

  const remote = {}
  for (const row of data) {
    ;(remote[row.unit_id] ??= []).push(row.lesson_id)
  }

  const local = getProgress()
  const merged = {}
  const unitIds = new Set([...Object.keys(local), ...Object.keys(remote)])
  for (const unitId of unitIds) {
    merged[unitId] = [
      ...new Set([...(local[unitId] ?? []), ...(remote[unitId] ?? [])]),
    ].sort((a, b) => a - b)
  }
  setProgress(merged)

  // Lo local que el servidor no tiene, se sube.
  for (const unitId of Object.keys(local)) {
    for (const lessonId of local[unitId]) {
      if (!(remote[unitId] ?? []).includes(lessonId)) {
        const { error: pushError } = await pushLessonToRemote(
          userId,
          Number(unitId),
          lessonId,
          null
        )
        if (pushError) {
          addPending({ type: 'progress', unitId: Number(unitId), lessonId, accuracy: null })
        }
      }
    }
  }

  return { progress: merged, error: null }
}

/**
 * Una unidad está desbloqueada si TODAS las anteriores están completas
 * (cada lección aprobada con ≥80%; solo entonces se marca completada).
 * Mirar solo la unidad previa no basta: con progreso incompleto en una
 * unidad temprana, las posteriores no deben abrirse.
 */
export function isUnitUnlocked(progress, units, unitIndex) {
  for (let i = 0; i < unitIndex; i++) {
    const unit = units[i]
    const complete = unit.lessons.every((l) =>
      isLessonCompleted(progress, unit.unitId, l.lessonNumber)
    )
    if (!complete) return false
  }
  return true
}

/**
 * Estado de cada lección de una unidad: 'done' | 'current' | 'locked'.
 * La lección actual es la primera no completada de una unidad desbloqueada.
 */
export function lessonStatus(progress, units, unitIndex, lessonNumber) {
  const unit = units[unitIndex]
  if (!isUnitUnlocked(progress, units, unitIndex)) return 'locked'
  if (isLessonCompleted(progress, unit.unitId, lessonNumber)) return 'done'
  const firstPending = unit.lessons.find(
    (l) => !isLessonCompleted(progress, unit.unitId, l.lessonNumber)
  )
  return firstPending?.lessonNumber === lessonNumber ? 'current' : 'locked'
}
