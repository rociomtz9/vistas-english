import { describe, it, expect, afterEach, vi } from 'vitest'
import {
  translate,
  generateFlashcards,
  generateQuestions,
} from '../activities'
import vocabEs from '../../data/vocab-es.json'

/*
 * Contenido: usa los JSON reales del curso si están presentes (máquina de
 * desarrollo); si no (clon público del repo), cae en los datos de ejemplo.
 * Las pruebas que dependen de las 44 lecciones reales se saltan con
 * skipIf(!hasReal), de modo que un clon corre en verde igualmente.
 */
const realGlob = import.meta.glob('../../data/vistas-*.json', { eager: true })
const sampleGlob = import.meta.glob('../../data/sample/*.json', { eager: true })
function pickJson(files, needle) {
  const k = Object.keys(files).find((x) => x.includes(needle))
  return k ? files[k].default ?? files[k] : null
}
const hasReal = !!(pickJson(realGlob, 'getting-started') && pickJson(realGlob, 'units'))
const srcGlob = hasReal ? realGlob : sampleGlob
const gettingStarted = pickJson(srcGlob, 'getting-started')
const unitLessons = pickJson(srcGlob, 'units')

/*
 * El generador baraja con Math.random, así que las pruebas sustituyen el
 * azar por un PRNG con semilla: mismo seed -> mismo resultado. Los
 * invariantes se comprueban barriendo muchas semillas sobre las 44
 * lecciones reales, no sobre una permutación concreta.
 */

const ALL_LESSONS = [...gettingStarted.lessons, ...unitLessons.lessons]

/** PRNG determinista (mulberry32). */
function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function seedRandom(seed) {
  vi.spyOn(Math, 'random').mockImplementation(mulberry32(seed))
}

/** Ejecuta `fn(lesson)` para cada lección con `seedCount` semillas. */
function forEachLessonAndSeed(fn, seedCount = 25) {
  for (const lesson of ALL_LESSONS) {
    for (let seed = 1; seed <= seedCount; seed++) {
      seedRandom(seed)
      fn(lesson, seed)
    }
  }
}

const lessonFixture = (overrides = {}) => ({
  id: 'fixture-1',
  unitId: 99,
  unitName: 'Fixture',
  lessonNumber: 1,
  title: 'Fixture lesson',
  grammar: ['fixture'],
  vocabulary: ['book', 'pen', 'chair', 'table'],
  dialogue: { text: 'A: What is this? B: It is a book.', audioUrl: null },
  ...overrides,
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('translate', () => {
  it('traduce sin distinguir mayúsculas', () => {
    expect(translate('book')).toBe('libro')
    expect(translate('Book')).toBe('libro')
    expect(translate('BOOK')).toBe('libro')
  })

  it('traduce términos de varias palabras', () => {
    expect(translate('Good morning')).toBe('buenos días')
    expect(translate('nice to meet you')).toBe('mucho gusto')
  })

  it('devuelve null cuando el término no está en el diccionario', () => {
    expect(translate('xyzzy')).toBeNull()
    expect(translate('')).toBeNull()
  })
})

describe('integridad de los datos del curso', () => {
  it('el diccionario cubre el 100% del vocabulario de las 44 lecciones', () => {
    const sinTraduccion = []
    for (const lesson of ALL_LESSONS) {
      for (const word of lesson.vocabulary) {
        if (!vocabEs[word.toLowerCase()]) sinTraduccion.push(`${lesson.id}: ${word}`)
      }
    }
    expect(sinTraduccion).toEqual([])
  })

  it.skipIf(!hasReal)('hay 44 lecciones y todas traen vocabulario y diálogo', () => {
    expect(ALL_LESSONS).toHaveLength(44)
    for (const lesson of ALL_LESSONS) {
      expect(lesson.vocabulary.length).toBeGreaterThan(0)
      expect(lesson.dialogue.text.length).toBeGreaterThan(0)
    }
  })
})

describe('generateFlashcards', () => {
  it('genera una tarjeta EN→ES por palabra', () => {
    const cards = generateFlashcards(lessonFixture())
    expect(cards).toEqual([
      { en: 'book', es: 'libro' },
      { en: 'pen', es: 'pluma / bolígrafo' },
      { en: 'chair', es: 'silla' },
      { en: 'table', es: 'mesa' },
    ])
  })

  it('respeta el orden y el texto original del vocabulario', () => {
    const lesson = lessonFixture({ vocabulary: ['Hi', 'Good morning'] })
    expect(generateFlashcards(lesson).map((c) => c.en)).toEqual(['Hi', 'Good morning'])
  })

  it('limita a 20 tarjetas aunque haya más vocabulario', () => {
    const lesson = lessonFixture({
      vocabulary: Array.from({ length: 37 }, (_, i) => `word-${i}`),
    })
    expect(generateFlashcards(lesson)).toHaveLength(20)
  })

  it('cae al término en inglés cuando no hay traducción', () => {
    const lesson = lessonFixture({ vocabulary: ['xyzzy'] })
    expect(generateFlashcards(lesson)).toEqual([{ en: 'xyzzy', es: 'xyzzy' }])
  })

  it('devuelve lista vacía si no hay vocabulario', () => {
    expect(generateFlashcards(lessonFixture({ vocabulary: [] }))).toEqual([])
  })

  it('nunca supera 20 tarjetas en ninguna lección real', () => {
    for (const lesson of ALL_LESSONS) {
      const cards = generateFlashcards(lesson)
      expect(cards.length).toBeGreaterThan(0)
      expect(cards.length).toBeLessThanOrEqual(20)
    }
  })

  it.skipIf(!hasReal)('no depende del azar (mismo resultado con semillas distintas)', () => {
    const lesson = ALL_LESSONS.find((l) => l.id === 'gs-3')
    seedRandom(1)
    const a = generateFlashcards(lesson)
    vi.restoreAllMocks()
    seedRandom(999)
    expect(generateFlashcards(lesson)).toEqual(a)
  })
})

describe('generateQuestions — invariantes en las 44 lecciones', () => {
  it('el índice `correct` siempre apunta a una opción existente', () => {
    forEachLessonAndSeed((lesson) => {
      for (const q of generateQuestions(lesson)) {
        expect(Number.isInteger(q.correct)).toBe(true)
        expect(q.correct).toBeGreaterThanOrEqual(0)
        expect(q.correct).toBeLessThan(q.options.length)
        expect(q.options[q.correct]).toBeTruthy()
      }
    })
  })

  it('nunca hay opciones duplicadas ni vacías', () => {
    forEachLessonAndSeed((lesson) => {
      for (const q of generateQuestions(lesson)) {
        expect(new Set(q.options).size).toBe(q.options.length)
        for (const option of q.options) {
          expect(typeof option).toBe('string')
          expect(option.trim()).not.toBe('')
        }
      }
    })
  })

  it('siempre ofrece al menos 3 opciones', () => {
    forEachLessonAndSeed((lesson) => {
      for (const q of generateQuestions(lesson)) {
        expect(q.options.length).toBeGreaterThanOrEqual(3)
        expect(q.options.length).toBeLessThanOrEqual(4)
      }
    })
  })

  it('genera exactamente 5 preguntas por lección', () => {
    forEachLessonAndSeed((lesson) => {
      expect(generateQuestions(lesson)).toHaveLength(5)
    })
  })

  it('solo produce los tipos conocidos, con su prompt correspondiente', () => {
    const prompts = {
      vocab: 'ELIGE LA TRADUCCIÓN CORRECTA',
      dialogue: 'COMPLETA EL DIÁLOGO',
      grammar: 'ELIGE LA PALABRA CORRECTA',
    }
    forEachLessonAndSeed((lesson) => {
      for (const q of generateQuestions(lesson)) {
        expect(Object.keys(prompts)).toContain(q.type)
        expect(q.prompt).toBe(prompts[q.type])
      }
    })
  })

  it('las preguntas de vocabulario traen la palabra y su audio', () => {
    forEachLessonAndSeed((lesson) => {
      for (const q of generateQuestions(lesson)) {
        if (q.type !== 'vocab') continue
        expect(q.word).toBeTruthy()
        expect(q.speak).toBe(q.word)
        expect(q.options[q.correct]).toBe(translate(q.word))
      }
    })
  })

  it('las preguntas de diálogo y gramática incluyen el hueco _____', () => {
    forEachLessonAndSeed((lesson) => {
      for (const q of generateQuestions(lesson)) {
        if (q.type === 'vocab') continue
        expect(q.text).toContain('_____')
      }
    })
  })

  it('la respuesta de gramática pertenece al mismo grupo funcional', () => {
    const FUNCTION_SETS = [
      ['am', 'is', 'are'],
      ['a', 'an', 'the'],
      ['this', 'that', 'these', 'those'],
      ['my', 'your', 'his', 'her', 'our', 'their'],
      ['he', 'she', 'it', 'we', 'they'],
      ['do', "don't", 'does', "doesn't"],
      ['what', 'where', 'who', 'when', 'how'],
      ['in', 'on', 'at', 'from'],
    ]
    forEachLessonAndSeed((lesson) => {
      for (const q of generateQuestions(lesson)) {
        if (q.type !== 'grammar') continue
        const set = FUNCTION_SETS.find((s) => s.includes(q.options[q.correct]))
        expect(set).toBeDefined()
        for (const option of q.options) expect(set).toContain(option)
      }
    })
  })
})

describe.skipIf(!hasReal)('determinismo', () => {
  const lesson = () => ALL_LESSONS.find((l) => l.id === 'gs-9')

  it('la misma semilla produce exactamente las mismas preguntas', () => {
    seedRandom(42)
    const a = generateQuestions(lesson())
    vi.restoreAllMocks()
    seedRandom(42)
    expect(generateQuestions(lesson())).toEqual(a)
  })

  it('semillas distintas producen preguntas distintas', () => {
    seedRandom(1)
    const a = generateQuestions(lesson())
    vi.restoreAllMocks()
    seedRandom(2)
    expect(generateQuestions(lesson())).not.toEqual(a)
  })
})

describe('casos borde', () => {
  it('no repite opciones cuando dos palabras comparten traducción', () => {
    // "hi" y "hello" traducen ambas a "hola"
    const lesson = lessonFixture({
      vocabulary: ['hi', 'hello', 'book', 'pen', 'chair'],
    })
    for (let seed = 1; seed <= 50; seed++) {
      seedRandom(seed)
      for (const q of generateQuestions(lesson)) {
        expect(new Set(q.options).size).toBe(q.options.length)
      }
      vi.restoreAllMocks()
    }
  })

  it('completa con distractores globales si la lección tiene poco vocabulario', () => {
    const lesson = lessonFixture({ vocabulary: ['book'] })
    seedRandom(7)
    const vocab = generateQuestions(lesson).filter((q) => q.type === 'vocab')
    expect(vocab.length).toBeGreaterThan(0)
    for (const q of vocab) {
      expect(q.options).toHaveLength(4)
      expect(q.options).toContain('libro')
    }
  })

  it('omite las preguntas de diálogo si el vocabulario no aparece en el texto', () => {
    const lesson = lessonFixture({
      vocabulary: ['book', 'pen', 'chair', 'table'],
      dialogue: { text: 'A: How are you? B: I am fine.', audioUrl: null },
    })
    seedRandom(3)
    expect(generateQuestions(lesson).some((q) => q.type === 'dialogue')).toBe(false)
  })

  it('omite la pregunta de gramática si el diálogo no tiene palabras funcionales', () => {
    const lesson = lessonFixture({
      dialogue: { text: 'Hello! Goodbye! Thanks!', audioUrl: null },
    })
    seedRandom(3)
    expect(generateQuestions(lesson).some((q) => q.type === 'grammar')).toBe(false)
  })

  it('no falla con vocabulario vacío', () => {
    seedRandom(5)
    const questions = generateQuestions(lessonFixture({ vocabulary: [] }))
    expect(Array.isArray(questions)).toBe(true)
    expect(questions.every((q) => q.type === 'grammar')).toBe(true)
  })

  it('no falla con términos que contienen apóstrofos o signos de regex', () => {
    const lesson = lessonFixture({
      vocabulary: ["What's your name?", "don't", 'a box of', 'book'],
      dialogue: { text: "A: What's your name? B: I don't know.", audioUrl: null },
    })
    seedRandom(11)
    expect(() => generateQuestions(lesson)).not.toThrow()
  })

  it('encuentra la palabra en el diálogo sin distinguir mayúsculas', () => {
    const lesson = lessonFixture({
      vocabulary: ['book', 'pen', 'chair', 'table'],
      dialogue: { text: 'A: Is this a BOOK? B: Yes, it is.', audioUrl: null },
    })
    let found = false
    for (let seed = 1; seed <= 30 && !found; seed++) {
      seedRandom(seed)
      found = generateQuestions(lesson).some((q) => q.type === 'dialogue')
      vi.restoreAllMocks()
    }
    expect(found).toBe(true)
  })

  it('exige que la lección traiga diálogo (precondición, no defensivo)', () => {
    const lesson = lessonFixture()
    delete lesson.dialogue
    seedRandom(1)
    expect(() => generateQuestions(lesson)).toThrow(TypeError)
  })
})

describe('regresiones de defectos corregidos', () => {
  /*
   * DEFECTO 1 (corregido) — src/services/activities.js:134
   * `clean` elimina los caracteres no alfabéticos, así que el marcador de
   * hablante "A:" se reducía a "a" y entraba en el grupo ['a','an','the'].
   * La pregunta borraba el nombre del hablante y pedía elegir un artículo:
   *   "_____: Good morning! B: Good morning!"  → a / an / the
   * Afectaba a 40 de 44 lecciones (26,3% de las preguntas de gramática).
   * Arreglo: se saltan los tokens que casan con /^[A-Z]:$/.
   */
  it('no convierte el marcador de hablante ("A:") en una pregunta de artículo', () => {
    const absurdas = []
    forEachLessonAndSeed((lesson) => {
      for (const q of generateQuestions(lesson)) {
        if (q.type === 'grammar' && /_____\s*:/.test(q.text)) {
          absurdas.push(`${lesson.id}: ${q.text}`)
        }
      }
    })
    expect(absurdas).toEqual([])
  })

  /*
   * DEFECTO 2 (corregido) — src/services/activities.js:92
   * Solo se sustituía la PRIMERA aparición de la palabra, así que si se
   * repetía en el diálogo la respuesta seguía a la vista:
   *   "A: _____! B: Good morning! How are you?"  → respuesta: Good morning
   * Afectaba al 10,5% de las preguntas de diálogo.
   * Arreglo: replaceAll con regex global.
   */
  it('no deja la respuesta visible en el texto del diálogo', () => {
    const filtradas = []
    forEachLessonAndSeed((lesson) => {
      for (const q of generateQuestions(lesson)) {
        if (q.type !== 'dialogue') continue
        const answer = q.options[q.correct]
        const re = new RegExp(`\\b${answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
        if (re.test(q.text)) filtradas.push(`${lesson.id}: "${answer}" en "${q.text}"`)
      }
    })
    expect(filtradas).toEqual([])
  })

  /*
   * DEFECTO 3 (corregido) — src/services/activities.js:99-110
   * Los distractores del diálogo se elegían solo por "no aparece en el
   * texto", así que un sinónimo de la respuesta podía salir como opción:
   * en gs-1 el hueco era "Bye!" y "Goodbye" (misma traducción: "adiós")
   * aparecía como distractor — elegirla se marcaba incorrecta sin que el
   * alumno pudiera distinguirlas.
   * Arreglo: se excluyen los candidatos cuya traducción coincide con la
   * de la respuesta (mismo criterio que vocabQuestion usa desde siempre).
   */
  it('ningún distractor de diálogo es sinónimo de la respuesta (misma traducción)', () => {
    const sinonimos = []
    forEachLessonAndSeed((lesson) => {
      for (const q of generateQuestions(lesson)) {
        if (q.type !== 'dialogue') continue
        const answerEs = translate(q.options[q.correct])
        for (let i = 0; i < q.options.length; i++) {
          if (i === q.correct) continue
          if (answerEs && translate(q.options[i]) === answerEs) {
            sinonimos.push(`${lesson.id}: "${q.options[i]}" ≈ "${q.options[q.correct]}"`)
          }
        }
      }
    })
    expect(sinonimos).toEqual([])
  })
})
