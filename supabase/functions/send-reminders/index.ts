// Edge Function: send-reminders
// - POST ?test=1 con JWT de usuario → notificación de prueba inmediata a ese usuario.
// - POST con header x-cron-secret (llamado por pg_cron cada hora) → envía el
//   recordatorio diario a los usuarios cuya notification_hour coincide con la
//   hora actual de America/Mexico_City.
// Desplegar con "Verify JWT" DESACTIVADO (el cron no manda JWT; cada rama valida lo suyo).

import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

webpush.setVapidDetails(
  Deno.env.get('VAPID_SUBJECT') ?? 'mailto:admin@example.com',
  Deno.env.get('VAPID_PUBLIC_KEY')!,
  Deno.env.get('VAPID_PRIVATE_KEY')!
)

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-cron-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

async function sendToUser(userId: string) {
  const { data: subs } = await supabase
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth')
    .eq('user_id', userId)

  const { data: streak } = await supabase
    .from('streak')
    .select('current')
    .eq('user_id', userId)
    .maybeSingle()

  const days = streak?.current ?? 0
  const payload = JSON.stringify({
    title: 'Vistas',
    body: `Racha de ${days} ${days === 1 ? 'día' : 'días'}. ¿Hoy practicas?`,
    url: '/',
  })

  let sent = 0
  for (const sub of subs ?? []) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        payload
      )
      sent++
    } catch (e) {
      // Suscripción muerta: se limpia.
      if (e?.statusCode === 404 || e?.statusCode === 410) {
        await supabase.from('push_subscriptions').delete().eq('id', sub.id)
      }
    }
  }
  return sent
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  const url = new URL(req.url)

  // Rama de prueba: autenticada con el JWT del usuario logueado.
  if (url.searchParams.get('test') === '1') {
    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '')
    const { data, error } = await supabase.auth.getUser(token)
    if (error || !data.user) {
      return new Response('unauthorized', { status: 401, headers: cors })
    }
    const sent = await sendToUser(data.user.id)
    return Response.json({ sent }, { headers: cors })
  }

  // Rama cron: autenticada con el secreto compartido.
  if (req.headers.get('x-cron-secret') !== Deno.env.get('CRON_SECRET')) {
    return new Response('unauthorized', { status: 401, headers: cors })
  }

  const hourNow = Number(
    new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hour12: false,
      timeZone: 'America/Mexico_City',
    }).format(new Date())
  )

  const { data: users } = await supabase
    .from('users')
    .select('id')
    .eq('notifications_enabled', true)
    .eq('notification_hour', hourNow)

  let sent = 0
  for (const user of users ?? []) {
    sent += await sendToUser(user.id)
  }

  return Response.json(
    { hour: hourNow, users: users?.length ?? 0, sent },
    { headers: cors }
  )
})
