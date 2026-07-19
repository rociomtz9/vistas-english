import { supabase } from './supabase'

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY
const FUNCTIONS_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = window.atob(base64)
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)))
}

export function pushSupported() {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

/**
 * Pide permiso, suscribe al push y guarda todo en Supabase.
 * Debe llamarse desde un gesto del usuario (click).
 */
export async function enablePush(userId) {
  if (!pushSupported()) {
    return { error: 'Este navegador no soporta notificaciones push.' }
  }

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    return { error: 'Permiso de notificaciones denegado.' }
  }

  const registration = await navigator.serviceWorker.ready
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
  })

  const json = subscription.toJSON()
  const { error: subError } = await supabase.from('push_subscriptions').upsert(
    {
      user_id: userId,
      endpoint: json.endpoint,
      p256dh: json.keys.p256dh,
      auth: json.keys.auth,
    },
    { onConflict: 'endpoint' }
  )
  if (subError) return { error: subError.message }

  const { error: userError } = await supabase
    .from('users')
    .update({ notifications_enabled: true })
    .eq('id', userId)
  if (userError) return { error: userError.message }

  return { error: null }
}

/** Cancela la suscripción local y desactiva las notificaciones. */
export async function disablePush(userId) {
  if (pushSupported()) {
    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.getSubscription()
    if (subscription) {
      await supabase
        .from('push_subscriptions')
        .delete()
        .eq('endpoint', subscription.endpoint)
      await subscription.unsubscribe()
    }
  }
  const { error } = await supabase
    .from('users')
    .update({ notifications_enabled: false })
    .eq('id', userId)
  return { error: error?.message ?? null }
}

export async function setNotificationHour(userId, hour) {
  const { error } = await supabase
    .from('users')
    .update({ notification_hour: hour })
    .eq('id', userId)
  return { error: error?.message ?? null }
}

export async function getNotificationSettings(userId) {
  const { data, error } = await supabase
    .from('users')
    .select('notifications_enabled, notification_hour, created_at')
    .eq('id', userId)
    .maybeSingle()
  return { settings: data, error }
}

/** Dispara la notificación de prueba vía la Edge Function. */
export async function sendTestNotification() {
  const { data } = await supabase.auth.getSession()
  const token = data?.session?.access_token
  if (!token) return { error: 'Sin sesión activa.' }

  try {
    const res = await fetch(`${FUNCTIONS_URL}/send-reminders?test=1`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
      },
    })
    if (!res.ok) return { error: `Error ${res.status}: ${await res.text()}` }
    const result = await res.json()
    if (result.sent === 0) {
      return { error: 'No hay suscripciones push activas en este dispositivo.' }
    }
    return { error: null, result }
  } catch (e) {
    return { error: e.message }
  }
}
