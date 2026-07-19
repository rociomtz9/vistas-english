import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import { useAuth } from '../hooks/useAuth'
import { enablePush, pushSupported } from '../services/notifications'

const inputClass =
  'w-full rounded-2xl border-2 border-line bg-white px-4 py-3.5 font-nunito text-[15px] font-bold text-ink placeholder:text-muted-3 outline-none focus:border-primary transition-colors'

/**
 * Login / Signup con Supabase Auth.
 */
export default function LoginPage() {
  const navigate = useNavigate()
  const { login, signup } = useAuth()

  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState(false)

  const isSignup = mode === 'signup'

  // Validación propia (el form lleva noValidate): mensajes en español y
  // con el estilo de la app, en lugar de la burbuja nativa del navegador
  // (que sale en el idioma del navegador y se corta en pantallas chicas).
  const validar = () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return 'Escribe un correo electrónico válido.'
    }
    if (password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres.'
    }
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setNotice(null)

    const invalid = validar()
    if (invalid) {
      setError(invalid)
      return
    }

    setError(null)
    setBusy(true)

    const action = isSignup
      ? signup({ email, password, name: name.trim() || undefined })
      : login({ email, password })
    const { session, error: authError } = await action
    setBusy(false)

    if (authError) {
      setError(traducirError(authError.message))
      return
    }

    if (session) {
      // Permiso de push aprovechando el gesto del click de login.
      if (pushSupported()) {
        try {
          await enablePush(session.user.id)
        } catch {
          /* sin permiso: la app funciona igual */
        }
      }
      navigate('/', { replace: true })
    } else if (isSignup) {
      setNotice('Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.')
      setMode('login')
    }
  }

  const toggleMode = () => {
    setMode(isSignup ? 'login' : 'signup')
    setError(null)
    setNotice(null)
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-paper px-6 pb-10 safe-top">
      <div className="mb-8 text-center">
        <h1 className="font-poppins text-4xl font-extrabold text-primary">Vistas</h1>
        <p className="mt-2 text-[15px] font-bold text-muted-1">
          Tu curso de inglés, a tu ritmo
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
          {isSignup && (
            <input
              type="text"
              autoComplete="name"
              placeholder="Nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          )}
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError(null)
            }}
            className={inputClass}
          />
          <input
            type="password"
            required
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            placeholder="Contraseña"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setError(null)
            }}
            className={inputClass}
          />

          {error && (
            <p className="text-[13.5px] font-bold text-coral" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="text-[13.5px] font-bold text-mint-bright" role="status">
              {notice}
            </p>
          )}

          <Button type="submit" disabled={busy}>
            {busy ? 'Un momento…' : isSignup ? 'Crear cuenta' : 'Entrar'}
          </Button>
        </form>
      </Card>

      <button
        onClick={toggleMode}
        className="mx-auto mt-5 border-none bg-transparent font-nunito text-sm font-bold text-muted-1 cursor-pointer"
      >
        {isSignup ? (
          <>
            ¿Ya tienes cuenta?{' '}
            <span className="text-primary">Inicia sesión</span>
          </>
        ) : (
          <>
            ¿Primera vez aquí?{' '}
            <span className="text-primary">Crea tu cuenta</span>
          </>
        )}
      </button>
    </div>
  )
}

function traducirError(message) {
  const map = {
    'Invalid login credentials': 'Correo o contraseña incorrectos.',
    'User already registered': 'Ya existe una cuenta con ese correo.',
    'Email not confirmed': 'Confirma tu correo antes de iniciar sesión.',
    'Password should be at least 6 characters.':
      'La contraseña debe tener al menos 6 caracteres.',
  }
  if (map[message]) return map[message]
  // Sin mapeo: no mostrar el mensaje técnico crudo de Supabase al usuario.
  console.warn('[auth] error sin traducción:', message)
  return 'No se pudo iniciar sesión. Intenta de nuevo.'
}
