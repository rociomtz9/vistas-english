import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navigation from '../components/common/Navigation'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import { CheckIcon } from '../components/common/Icon'
import { useAuth } from '../hooks/useAuth'
import { useStreak } from '../hooks/useStreak'
import { supabase } from '../services/supabase'
import {
  enablePush,
  disablePush,
  setNotificationHour,
  getNotificationSettings,
  sendTestNotification,
  pushSupported,
} from '../services/notifications'
import { getLesson, unitLabel } from '../services/lessons'

/**
 * Perfil: cuenta, dashboard de racha, timeline de lecciones y notificaciones.
 */
export default function PerfilPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const streak = useStreak()

  const [settings, setSettings] = useState(null)
  const [recent, setRecent] = useState([])
  const [status, setStatus] = useState(null)
  const [busy, setBusy] = useState(false)

  const name = user?.user_metadata?.name
  const initial = name?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? '?'

  useEffect(() => {
    if (!user) return
    getNotificationSettings(user.id).then(({ settings }) => setSettings(settings))
    supabase
      .from('progress')
      .select('unit_id, lesson_id, accuracy, updated_at')
      .eq('user_id', user.id)
      .eq('completed', true)
      .order('updated_at', { ascending: false })
      .limit(5)
      .then(({ data }) => setRecent(data ?? []))
  }, [user?.id])

  const registeredAt = settings?.created_at
    ? new Date(settings.created_at).toLocaleDateString('es-MX', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null

  const toggleNotifications = async () => {
    setBusy(true)
    setStatus(null)
    const action = settings?.notifications_enabled
      ? disablePush(user.id)
      : enablePush(user.id)
    const { error } = await action
    setBusy(false)
    if (error) {
      setStatus({ type: 'error', text: error })
    } else {
      setSettings((s) => ({ ...s, notifications_enabled: !s?.notifications_enabled }))
    }
  }

  const changeHour = async (hour) => {
    setSettings((s) => ({ ...s, notification_hour: hour }))
    await setNotificationHour(user.id, hour)
  }

  const testNotification = async () => {
    setBusy(true)
    setStatus(null)
    const { error } = await sendTestNotification()
    setBusy(false)
    setStatus(
      error
        ? { type: 'error', text: error }
        : { type: 'ok', text: 'Notificación enviada. Debería llegar en segundos.' }
    )
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper safe-top">
      <main className="flex-1 space-y-4 px-5 pb-28 pt-8">
        {/* Cuenta */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-primary-100 font-poppins text-3xl font-extrabold text-primary">
            {initial}
          </div>
          {name && (
            <div className="font-poppins text-xl font-extrabold text-ink">{name}</div>
          )}
          <div className="text-[14px] font-bold text-muted-1">{user?.email}</div>
          {registeredAt && (
            <div className="text-[12px] font-semibold text-muted-3">
              Miembro desde el {registeredAt}
            </div>
          )}
        </div>

        {/* Racha */}
        <Card className="flex items-center gap-4">
          <FlameBadge active={streak.current > 0} />
          <div className="flex-1">
            <div className="font-poppins text-2xl font-extrabold text-ink">
              {streak.current} {streak.current === 1 ? 'día' : 'días'}
            </div>
            <div className="text-[12.5px] font-bold text-muted-1">Racha actual</div>
          </div>
          <div className="text-right">
            <div className="font-poppins text-2xl font-extrabold text-yellow-dark">
              {streak.maxStreak}
            </div>
            <div className="text-[12.5px] font-bold text-muted-1">Mejor racha</div>
          </div>
        </Card>

        {/* Timeline de lecciones */}
        <Card>
          <div className="mb-3 font-poppins text-[11px] font-bold tracking-[1.5px] text-muted-4">
            ÚLTIMAS LECCIONES
          </div>
          {recent.length === 0 ? (
            <p className="text-[13.5px] font-semibold text-muted-2">
              Aún no completas ninguna lección.
            </p>
          ) : (
            <div className="relative flex flex-col gap-4 pl-1">
              <div className="absolute bottom-2 left-[13px] top-2 w-[3px] rounded-sm bg-line-soft" />
              {recent.map((row) => (
                <TimelineItem key={`${row.unit_id}-${row.lesson_id}`} row={row} />
              ))}
            </div>
          )}
        </Card>

        {/* Notificaciones */}
        <Card>
          <div className="mb-3 font-poppins text-[11px] font-bold tracking-[1.5px] text-muted-4">
            NOTIFICACIONES
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-nunito text-[15px] font-extrabold text-ink">
                Recordatorio diario
              </div>
              <div className="text-[12.5px] font-bold text-muted-1">
                "Racha de {streak.current}{' '}
                {streak.current === 1 ? 'día' : 'días'}. ¿Hoy practicas?"
              </div>
            </div>
            <ToggleSwitch
              on={!!settings?.notifications_enabled}
              disabled={busy || !pushSupported()}
              onClick={toggleNotifications}
            />
          </div>

          {settings?.notifications_enabled && (
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="font-nunito text-[15px] font-extrabold text-ink">
                Hora del recordatorio
              </div>
              <select
                value={settings?.notification_hour ?? 8}
                onChange={(e) => changeHour(Number(e.target.value))}
                className="rounded-xl border-2 border-line bg-white px-3 py-2 font-nunito text-[15px] font-extrabold text-primary outline-none focus:border-primary"
              >
                {Array.from({ length: 15 }, (_, i) => i + 6).map((h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, '0')}:00
                  </option>
                ))}
              </select>
            </div>
          )}

          {!pushSupported() && (
            <p className="mt-3 text-[12.5px] font-semibold text-muted-2">
              Este navegador no soporta notificaciones push. En iPhone: instala la
              app en la pantalla de inicio (iOS 16.4+).
            </p>
          )}

          <button
            onClick={testNotification}
            disabled={busy}
            className="mt-4 w-full cursor-pointer rounded-2xl border-2 border-primary/40 bg-transparent p-3 font-poppins text-sm font-bold text-primary disabled:opacity-40"
          >
            Enviar notificación de prueba ahora
          </button>

          {status && (
            <p
              role="status"
              className={`mt-3 text-[13px] font-bold ${
                status.type === 'error' ? 'text-coral' : 'text-mint-bright'
              }`}
            >
              {status.text}
            </p>
          )}
        </Card>

        <Button variant="primary" onClick={handleLogout}>
          Cerrar sesión
        </Button>
      </main>
      <Navigation />
    </div>
  )
}

/** Flama SVG animada (el design system evita emojis). */
function FlameBadge({ active }) {
  return (
    <div
      className={`grid h-16 w-16 shrink-0 place-items-center rounded-[20px] ${
        active ? 'bg-yellow-pill' : 'bg-neutral-100 bg-line-soft'
      }`}
    >
      <svg
        width="34"
        height="34"
        viewBox="0 0 24 24"
        className={active ? 'animate-[vistaBob_1.9s_ease-in-out_infinite]' : ''}
      >
        <path
          d="M12 2c.6 3-0.6 4.8-2 6.3C8.4 10 7 11.7 7 14a5 5 0 0010 0c0-1.1-.3-2-.8-2.9-.9 1-1.9 1.5-1.9 1.5.5-2.5-.2-5.2-1.6-7.2C11.9 4.2 12 2 12 2z"
          fill={active ? '#FF6B6B' : '#B4B4BC'}
        />
        <path
          d="M12 21a3.4 3.4 0 01-3.4-3.4c0-1.4.8-2.3 1.7-3.2.7-.7 1.4-1.4 1.7-2.4.9 1 1.4 2.3 1.4 3.6 0 .7.6.7 1-.1.4.7.6 1.4.6 2.1A3.4 3.4 0 0112 21z"
          fill={active ? '#FFC93C' : '#D5D5DB'}
        />
      </svg>
    </div>
  )
}

function ToggleSwitch({ on, disabled, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      role="switch"
      aria-checked={on}
      className={`relative h-8 w-[52px] shrink-0 cursor-pointer rounded-full border-none transition-colors disabled:opacity-40 ${
        on ? 'bg-mint' : 'bg-line'
      }`}
    >
      <span
        className={`absolute top-1 grid h-6 w-6 place-items-center rounded-full bg-white shadow transition-all ${
          on ? 'left-[24px]' : 'left-1'
        }`}
      >
        {on && <CheckIcon size={13} color="#6BCB77" />}
      </span>
    </button>
  )
}

function TimelineItem({ row }) {
  const lesson = getLesson(row.unit_id, row.lesson_id)
  const date = new Date(row.updated_at).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
  })

  return (
    <div className="relative z-[1] flex items-center gap-3">
      <div className="grid h-7 w-7 shrink-0 place-items-center rounded-[9px] bg-primary">
        <CheckIcon size={14} />
      </div>
      <div className="flex-1">
        <div className="font-nunito text-[14.5px] font-extrabold text-ink">
          {lesson?.title ?? `Lección ${row.lesson_id}`}
        </div>
        <div className="text-[11.5px] font-bold text-muted-3">
          {unitLabel(row.unit_id)} · {date}
          {row.accuracy != null && ` · ${Math.round(row.accuracy * 100)}% aciertos`}
        </div>
      </div>
    </div>
  )
}
