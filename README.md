# Vistas — Aprende inglés

Aplicación web progresiva (PWA) para estudiar inglés de nivel básico, basada en la estructura del curso *Vistas: An Interactive Course in English, Level 1*. Pensada para uso móvil, con progreso sincronizado en la nube y funcionamiento offline-first.

## Características

- **44 lecciones en 11 unidades** (Getting Started + Units 1–10), con desbloqueo secuencial: cada lección exige **≥ 80 % de aciertos** para avanzar.
- **Actividades generadas automáticamente** a partir del contenido de cada lección: preguntas de traducción de vocabulario, diálogos para completar y gramática (palabras funcionales). Nada está escrito a mano.
- **Flashcards EN → ES** del vocabulario de cada lección (diccionario propio de 435 términos).
- **Racha de días** consecutivos de estudio, con máximo histórico.
- **Notificaciones push** de recordatorio a la hora que elija el usuario (service worker + Supabase Edge Function con cron).
- **Offline-first**: el progreso se guarda al instante en LocalStorage y se sincroniza con Supabase en segundo plano; una cola de pendientes reintenta lo que falle.
- **Pronunciación** con la Web Speech API (SpeechSynthesis).

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + Vite, React Router, Tailwind CSS |
| Backend | Supabase (Auth, Postgres con RLS, Edge Functions) |
| Push | Web Push (VAPID) + service worker propio |
| Tests | Vitest — suite de propiedades con PRNG con semilla |
| Hosting | Vercel (SPA con rewrites) |

## Desarrollo local

```bash
npm install
npm run dev        # servidor de desarrollo en :5173
npm test           # tests en modo watch
npm run test:run   # tests una sola vez (CI)
npm run build      # build de producción
```

Crea un archivo `.env.local` en la raíz (no se versiona):

```
VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co
VITE_SUPABASE_ANON_KEY=<tu-anon-key>
VITE_VAPID_PUBLIC_KEY=<tu-clave-publica-vapid>
```

El esquema de base de datos está en `supabase/schema.sql` y `supabase/schema-fase2.sql` (tablas `users`, `progress`, `streak`, `push_subscriptions`, todas con Row Level Security). La Edge Function `send-reminders` requiere los secretos `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` y `CRON_SECRET` configurados en Supabase.

## Estructura

```
src/
  components/   # UI por dominio: map, lesson, flashcard, feedback, summary, common
  data/         # contenido del curso (JSON) y diccionario EN→ES
  hooks/        # useAuth, useStreak
  pages/        # Home (mapa), LessonPage, FlashcardsPage, PerfilPage, LoginPage
  services/     # lessons, activities (generador), progress, streak, sync, auth, notifications
supabase/       # esquema SQL y Edge Function send-reminders
public/         # manifest PWA y service worker (sw.js)
```

> **Nota:** los JSON con el **contenido del curso**
> (`vistas-lessons-index.json`, `vistas-getting-started.json`,
> `vistas-units.json`) no se versionan por ser material editorial de
> terceros; el código los espera para compilar. El diccionario
> `vocab-es.json` **sí** se versiona, porque es de elaboración propia.
> Consulta *Notas educativas* más abajo.

## Cómo se generan las actividades

`src/services/activities.js` deriva todo del contenido de la lección: baraja el vocabulario para las preguntas de traducción (con distractores de la misma lección), abre huecos en el diálogo real cuidando de no dejar la respuesta visible ni ofrecer sinónimos como distractores, y localiza palabras funcionales (`am/is/are`, `this/that`…) para las preguntas de gramática. La suite de tests verifica estos invariantes sobre las 44 lecciones con decenas de semillas aleatorias.

## Licencia

Este código está bajo licencia MIT. Eres libre de usar, modificar y distribuir.

## Notas educativas

Este proyecto utiliza la estructura curricular de "Vistas: An Interactive Course in English"
(H. Douglas Brown, Prentice Hall, 1992) como referencia educativa personal.
