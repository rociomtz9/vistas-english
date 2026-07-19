import { STORAGE_KEYS } from '../utils/constants'

/** Helpers de LocalStorage (cache local que se sincroniza a Supabase). */

export function getJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function setJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

/** Borra la cache de la app (no toca la sesión de Supabase). */
export function clearAppData() {
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key))
  notifyDataChanged()
}

/** Borra TODO el storage del origen. Solo tras cerrar sesión. */
export function clearAllStorage() {
  localStorage.clear()
  notifyDataChanged()
}

function notifyDataChanged() {
  window.dispatchEvent(new Event('vistas:progress'))
  window.dispatchEvent(new Event('vistas:streak'))
}

/* Dueño de la cache: el user_id al que pertenece la data guardada. */

export function getCacheOwner() {
  return localStorage.getItem(STORAGE_KEYS.owner)
}

/**
 * Garantiza que la cache local pertenezca a `userId`. Si venía de otra
 * cuenta (o de una sesión sin dueño registrado), la borra antes de que
 * nadie la lea o la suba a Supabase.
 * @returns {boolean} true si hubo que limpiar.
 */
export function ensureCacheOwner(userId) {
  if (!userId) return false
  if (getCacheOwner() === userId) return false

  clearAppData()
  localStorage.setItem(STORAGE_KEYS.owner, userId)
  return true
}

/* Cola de operaciones pendientes de subir (offline / errores de red). */

export function getPending() {
  return getJSON(STORAGE_KEYS.pendingSync, [])
}

export function addPending(item) {
  setJSON(STORAGE_KEYS.pendingSync, [...getPending(), item])
}

export function setPending(items) {
  setJSON(STORAGE_KEYS.pendingSync, items)
}
