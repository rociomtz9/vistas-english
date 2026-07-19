import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/common/Header'
import Navigation from '../components/common/Navigation'
import UnitMap from '../components/map/UnitMap'
import { getUnits } from '../services/lessons'
import {
  getProgress,
  isUnitUnlocked,
  lessonStatus,
} from '../services/progress'
import { useStreak } from '../hooks/useStreak'

const units = getUnits()

/**
 * Mapa de unidades (pantalla principal): las 11 unidades del curso.
 */
export default function Home() {
  const navigate = useNavigate()
  const [progress, setProgress] = useState(getProgress)
  const streak = useStreak()

  // Refleja el progreso que llega del sync en background.
  useEffect(() => {
    const refresh = () => setProgress(getProgress())
    window.addEventListener('vistas:progress', refresh)
    return () => window.removeEventListener('vistas:progress', refresh)
  }, [])

  const openLesson = (unitId, lessonNumber) => {
    navigate(`/leccion/${unitId}/${lessonNumber}`)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header streak={streak.current} />

      <main className="no-scrollbar flex-1 overflow-y-auto px-5 pb-28 pt-[22px]">
        {units.map((unit, i) => (
          <UnitMap
            key={unit.unitId}
            unit={unit}
            first={i === 0}
            unlocked={isUnitUnlocked(progress, units, i)}
            statusFor={(lessonNumber) =>
              lessonStatus(progress, units, i, lessonNumber)
            }
            onOpenLesson={openLesson}
          />
        ))}
      </main>

      <Navigation />
    </div>
  )
}
