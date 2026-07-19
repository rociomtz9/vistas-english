import vocabEs from '../data/vocab-es.json'

/*
 * Generador automático de actividades a partir del contenido de cada
 * lección (vocabulary / dialogue / grammar). Todo se deriva de los JSON:
 * no hay actividades escritas a mano.
 */

const MAX_FLASHCARDS = 20
const MAX_QUESTIONS = 5
const MIN_QUESTIONS = 3
const OPTION_COUNT = 4

export function translate(term) {
  return vocabEs[term.toLowerCase()] ?? null
}

function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pick(array, count) {
  return shuffle(array).slice(0, count)
}

/** Tarjetas EN→ES del vocabulario de la lección (máx. 20). */
export function generateFlashcards(lesson) {
  return lesson.vocabulary.slice(0, MAX_FLASHCARDS).map((en) => ({
    en,
    es: translate(en) ?? en,
  }))
}

/* ---------- preguntas de vocabulario (traducción) ---------- */

const GLOBAL_ES = [...new Set(Object.values(vocabEs))]

function vocabQuestion(word, lessonVocab) {
  const correct = translate(word)
  if (!correct) return null

  const distractorPool = lessonVocab
    .filter((v) => v !== word)
    .map(translate)
    .filter((es) => es && es !== correct)

  let distractors = pick([...new Set(distractorPool)], OPTION_COUNT - 1)
  if (distractors.length < OPTION_COUNT - 1) {
    const extra = GLOBAL_ES.filter(
      (es) => es !== correct && !distractors.includes(es)
    )
    distractors = [...distractors, ...pick(extra, OPTION_COUNT - 1 - distractors.length)]
  }

  const options = shuffle([correct, ...distractors])
  return {
    type: 'vocab',
    prompt: 'ELIGE LA TRADUCCIÓN CORRECTA',
    word,
    speak: word,
    options,
    correct: options.indexOf(correct),
  }
}

/* ---------- preguntas de diálogo (completar hueco) ---------- */

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function findInDialogue(term, text) {
  return new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i').exec(text)
}

function dialogueQuestion(lesson, usedWords) {
  const text = lesson.dialogue.text
  const candidates = lesson.vocabulary.filter(
    (v) =>
      !usedWords.has(v) &&
      v.split(' ').length <= 2 &&
      findInDialogue(v, text)
  )
  if (candidates.length === 0) return null

  const word = pick(candidates, 1)[0]
  // Se abre hueco en TODAS las apariciones: dejar una a la vista revelaría
  // la respuesta.
  const gapped = text.replaceAll(
    new RegExp(`\\b${escapeRegExp(word)}\\b`, 'gi'),
    '_____'
  )

  // Un sinónimo de la respuesta (misma traducción: Goodbye/Bye -> "adiós")
  // no puede ser distractor: el alumno no tiene forma de distinguirlos.
  const answerEs = translate(word)
  const distractors = pick(
    lesson.vocabulary.filter(
      (v) =>
        v !== word &&
        v.split(' ').length <= 2 &&
        !findInDialogue(v, text) &&
        !(answerEs && translate(v) === answerEs)
    ),
    OPTION_COUNT - 1
  )
  if (distractors.length < 2) return null

  const options = shuffle([word, ...distractors])
  return {
    type: 'dialogue',
    prompt: 'COMPLETA EL DIÁLOGO',
    text: gapped,
    options,
    correct: options.indexOf(word),
    usedWord: word,
  }
}

/* ---------- preguntas de gramática (palabra funcional) ---------- */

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

function grammarQuestion(lesson) {
  const text = lesson.dialogue.text
  const tokens = text.split(/\s+/)

  const found = []
  for (let i = 0; i < tokens.length; i++) {
    // "A:" / "B:" marcan quién habla, no son artículos ni pronombres.
    if (/^[A-Z]:$/.test(tokens[i])) continue
    const clean = tokens[i].replace(/[^a-zA-Z']/g, '').toLowerCase()
    const set = FUNCTION_SETS.find((s) => s.includes(clean))
    if (set && clean.length > 0) found.push({ i, clean, set })
  }
  if (found.length === 0) return null

  const target = pick(found, 1)[0]
  const gappedTokens = [...tokens]
  gappedTokens[target.i] = tokens[target.i].replace(/[a-zA-Z']+/, '_____')

  const distractors = pick(
    target.set.filter((w) => w !== target.clean),
    OPTION_COUNT - 1
  )
  const options = shuffle([target.clean, ...distractors])
  return {
    type: 'grammar',
    prompt: 'ELIGE LA PALABRA CORRECTA',
    text: gappedTokens.join(' '),
    options,
    correct: options.indexOf(target.clean),
  }
}

/* ---------- armado de la lección ---------- */

/**
 * 3–5 preguntas por lección: 2 de vocabulario, hasta 2 de diálogo y 1 de
 * gramática; si algún tipo no se puede generar, se rellena con vocabulario.
 */
export function generateQuestions(lesson) {
  const questions = []
  const usedWords = new Set()

  const translatable = lesson.vocabulary.filter((v) => translate(v))

  for (const word of pick(translatable, 2)) {
    const q = vocabQuestion(word, lesson.vocabulary)
    if (q) {
      questions.push(q)
      usedWords.add(word)
    }
  }

  for (let i = 0; i < 2 && questions.length < MAX_QUESTIONS - 1; i++) {
    const q = dialogueQuestion(lesson, usedWords)
    if (!q) break
    questions.push(q)
    usedWords.add(q.usedWord)
  }

  const grammar = grammarQuestion(lesson)
  if (grammar && questions.length < MAX_QUESTIONS) questions.push(grammar)

  // Relleno con más vocabulario hasta el mínimo/máximo
  const remaining = translatable.filter((v) => !usedWords.has(v))
  for (const word of shuffle(remaining)) {
    if (questions.length >= MAX_QUESTIONS) break
    const q = vocabQuestion(word, lesson.vocabulary)
    if (q) {
      questions.push(q)
      usedWords.add(word)
    }
  }

  return shuffle(questions).slice(0, Math.max(MIN_QUESTIONS, questions.length))
}
