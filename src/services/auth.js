import { supabase } from './supabase'

/**
 * Registra un nuevo usuario con email y contraseña.
 * @returns {{ user, session, error }}
 */
export async function signup({ email, password, name }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
    },
  })
  return { user: data?.user ?? null, session: data?.session ?? null, error }
}

/**
 * Inicia sesión con email y contraseña.
 * @returns {{ user, session, error }}
 */
export async function login({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  return { user: data?.user ?? null, session: data?.session ?? null, error }
}

/**
 * Cierra la sesión del usuario actual.
 */
export async function logout() {
  const { error } = await supabase.auth.signOut()
  return { error }
}

/**
 * Devuelve la sesión activa (si existe).
 */
export async function getSession() {
  const { data, error } = await supabase.auth.getSession()
  return { session: data?.session ?? null, error }
}

/**
 * Suscribe un callback a los cambios de autenticación.
 * Devuelve la función para cancelar la suscripción.
 */
export function onAuthStateChange(callback) {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session)
  })
  return () => subscription.unsubscribe()
}
