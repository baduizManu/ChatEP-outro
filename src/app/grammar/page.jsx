"use client";

import Link from "next/link";
import { useEffect, useReducer, useRef, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import styles from "./grammar.module.css";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const GRAMMAR_TOPICS = [
  {
    "id": "to-be",
    "title": "Verb to be",
    "label": "Ser e estar",
    "level": "A1",
    "headline": "Comece por quem você é.",
    "explanation": "Use o verbo to be para falar de identidade, profissão, estado ou localização no presente. A forma muda de acordo com o sujeito.",
    "patterns": [
      "I + am",
      "He / she / it + is",
      "You / we / they + are"
    ],
    "examples": [
      {
        "english": "My brother is a musician.",
        "portuguese": "Meu irmão é músico."
      },
      {
        "english": "We are ready for class.",
        "portuguese": "Estamos prontos para a aula."
      }
    ],
    "tip": "Para negar, coloque not depois do verbo. Para perguntar, coloque am, is ou are antes do sujeito.",
    "references": [
      {
        "title": "To be no presente",
        "url": "https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple-be"
      }
    ]
  },
  {
    "id": "present-simple",
    "title": "Simple present",
    "label": "Hábitos e rotinas",
    "level": "A1",
    "headline": "Conte como é o seu dia.",
    "explanation": "Use o simple present para hábitos e fatos gerais. Em frases afirmativas com he, she ou it, o verbo normalmente recebe -s ou -es. Nas perguntas e negativas, usamos do ou does e o verbo na forma base.",
    "patterns": [
      "I / you / we / they + verbo",
      "He / she / it + verbo com -s",
      "Do / does + sujeito + verbo?"
    ],
    "examples": [
      {
        "english": "My sister reads before bed.",
        "portuguese": "Minha irmã lê antes de dormir."
      },
      {
        "english": "Do your friends enjoy music?",
        "portuguese": "Seus amigos gostam de música?"
      }
    ],
    "tip": "Depois de does ou doesn't, o verbo principal fica na forma base: Does she study? e She doesn't study.",
    "references": [
      {
        "title": "Simple present",
        "url": "https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple"
      }
    ]
  },
  {
    "id": "articles",
    "title": "Articles",
    "label": "A, an e the",
    "level": "A1",
    "headline": "Dê contexto aos substantivos.",
    "explanation": "Use a ou an para apresentar uma pessoa ou coisa contável no singular, sem indicar uma específica. Use the quando o contexto já identifica de quem ou do que você está falando. Para falar de plurais em geral, normalmente não usamos artigo.",
    "patterns": [
      "A + som de consoante",
      "An + som de vogal",
      "The + algo identificado"
    ],
    "examples": [
      {
        "english": "Leo is an engineer.",
        "portuguese": "Leo é engenheiro."
      },
      {
        "english": "I found a coin. The coin was old.",
        "portuguese": "Encontrei uma moeda. A moeda era antiga."
      }
    ],
    "tip": "A escolha entre a e an depende do som seguinte: a university, mas an hour. Nas alternativas, — significa sem artigo.",
    "references": [
      {
        "title": "Artigos em inglês",
        "url": "https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2-grammar/articles-a-an-the"
      }
    ]
  },
  {
    "id": "present-continuous",
    "title": "Present continuous",
    "label": "Ações em andamento",
    "level": "A2",
    "headline": "Fale do que acontece agora.",
    "explanation": "Um dos usos do present continuous é descrever ações em andamento no momento da fala. Combine am, is ou are com o verbo terminado em -ing.",
    "patterns": [
      "Sujeito + am / is / are + verbo-ing",
      "Sujeito + am / is / are + not + verbo-ing"
    ],
    "examples": [
      {
        "english": "The children are drawing now.",
        "portuguese": "As crianças estão desenhando agora."
      },
      {
        "english": "I am preparing lunch at the moment.",
        "portuguese": "Estou preparando o almoço neste momento."
      }
    ],
    "tip": "Não esqueça o verbo to be: She is reading está completo; She reading não forma uma frase afirmativa completa nesse contexto.",
    "references": [
      {
        "title": "Present continuous",
        "url": "https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-continuous"
      }
    ]
  },
  {
    "id": "past-simple",
    "title": "Simple past",
    "label": "Histórias do passado",
    "level": "A2",
    "headline": "Conte o que já aconteceu.",
    "explanation": "Use o simple past para acontecimentos em um período passado já encerrado. Verbos regulares geralmente recebem -ed; os irregulares têm formas próprias. Em perguntas e negativas com did, o verbo principal volta à forma base.",
    "patterns": [
      "Sujeito + verbo no passado",
      "Sujeito + did not + verbo base",
      "Did + sujeito + verbo base?"
    ],
    "examples": [
      {
        "english": "Ana visited her cousins yesterday.",
        "portuguese": "Ana visitou os primos ontem."
      },
      {
        "english": "Did your team win last week?",
        "portuguese": "Seu time ganhou na semana passada?"
      }
    ],
    "tip": "O verbo to be usa was ou were no passado e forma perguntas e negativas sem did: Were they tired? They were not tired.",
    "references": [
      {
        "title": "Simple past",
        "url": "https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/past-continuous-past-simple"
      }
    ]
  },
  {
    "id": "prepositions",
    "title": "Prepositions",
    "label": "Tempo e lugar",
    "level": "A1",
    "headline": "Encontre o tempo e o lugar.",
    "explanation": "In, on e at ajudam a localizar acontecimentos no tempo e no espaço. Para tempo, usamos in com meses, on com dias e at com horários. Para lugar, in pode indicar o interior de um espaço e on, uma superfície.",
    "patterns": [
      "In July · in a box",
      "On Monday · on a table",
      "At eight o'clock · at the entrance"
    ],
    "examples": [
      {
        "english": "Our course starts in September.",
        "portuguese": "Nosso curso começa em setembro."
      },
      {
        "english": "Your glasses are on the shelf.",
        "portuguese": "Seus óculos estão sobre a prateleira."
      }
    ],
    "tip": "Observe o contexto antes de escolher: in the box significa dentro da caixa; on the box significa sobre a caixa.",
    "references": [
      {
        "title": "Preposições de tempo",
        "url": "https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2-grammar/prepositions-of-time-at-in-on"
      },
      {
        "title": "Preposições de lugar",
        "url": "https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/prepositions-place"
      }
    ]
  }
];

function invalidResponse(code) {
  return Object.assign(new Error(code), { code });
}

function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function documentId(value) {
  return typeof value === "string" ? value : value?._id;
}

async function requestJson(url, { token, signal, body } = {}) {
  const controller = new AbortController();
  let timedOut = false;
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  else signal?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, 20000);
  try {
    const response = await fetch(url, {
      method: body === undefined ? "GET" : "POST",
      cache: "no-store",
      signal: controller.signal,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (!response.ok) throw Object.assign(new Error("http-error"), { status: response.status });
    return await response.json();
  } catch (error) {
    if (timedOut && !signal?.aborted) throw invalidResponse("timeout");
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}

function requestMessage(error, fallback) {
  if (error?.status === 401 || error?.status === 403) return "Sua sessão não pôde ser autorizada. Entre novamente para acessar sua conta.";
  if (error?.code === "timeout") return "O servidor demorou para responder. Tente novamente.";
  if (error?.code === "invalid-exercises") return "Os exercícios recebidos estão fora do formato esperado. Confira os dados cadastrados no banco.";
  if (error?.code === "unknown-topic") return "Há exercícios de um tópico sem explicação cadastrada nesta página. Confira o topicId dos exercícios.";
  if (error?.code === "invalid-progress") return "O servidor retornou um progresso inválido. Tente carregar novamente.";
  if (error?.code === "invalid-save") return "O servidor não confirmou o registro desta resposta. Sua alternativa foi mantida; tente novamente.";
  return fallback;
}

function buildLessons(data) {
  if (!Array.isArray(data)) throw invalidResponse("invalid-exercises");
  const ids = new Set();
  const grouped = new Map(GRAMMAR_TOPICS.map((topic) => [topic.id, []]));
  for (const exercise of data) {
    const id = exercise?._id;
    if (!isText(id) || !/^[a-f\d]{24}$/i.test(id) || ids.has(id) || exercise.type !== "grammar" || !isText(exercise.topicId) || !isText(exercise.level) || !isText(exercise.instruction) || !isText(exercise.question) || !Array.isArray(exercise.options) || exercise.options.length < 2 || !exercise.options.every(isText) || !Number.isInteger(exercise.correctAnswer) || exercise.correctAnswer < 0 || exercise.correctAnswer >= exercise.options.length || !isText(exercise.explanation)) {
      throw invalidResponse("invalid-exercises");
    }
    if (!grouped.has(exercise.topicId)) throw invalidResponse("unknown-topic");
    ids.add(id);
    grouped.get(exercise.topicId).push({
      id,
      topicId: exercise.topicId,
      level: exercise.level,
      instruction: exercise.instruction,
      sentence: exercise.question,
      options: [...exercise.options],
      correctIndex: exercise.correctAnswer,
      explanation: exercise.explanation,
    });
  }
  return GRAMMAR_TOPICS.map((topic) => ({
    ...topic,
    questions: grouped.get(topic.id).sort((a, b) => a.id.localeCompare(b.id)),
  }));
}

function readProgress(data, lessons) {
  if (!Array.isArray(data)) throw invalidResponse("invalid-progress");
  const validIds = new Set(lessons.flatMap((lesson) => lesson.questions.map((question) => question.id)));
  const progress = {};
  for (const record of data) {
    if (record?.type !== "grammar") continue;
    const id = documentId(record.exerciseId);
    if (!validIds.has(id)) continue;
    if (typeof record.isCorrect !== "boolean" || !isText(record.userAnswer)) throw invalidResponse("invalid-progress");
    const previous = progress[id];
    const date = Date.parse(record.updatedAt || record.createdAt || "") || 0;
    const previousDate = Date.parse(previous?.updatedAt || previous?.createdAt || "") || 0;
    if (!previous || date >= previousDate) progress[id] = { ...record, exerciseId: id };
  }
  return progress;
}

function getTopicProgress(lesson, progress) {
  const results = lesson.questions.map((question) => progress?.[question.id]).filter(Boolean);
  return {
    answeredCount: results.length,
    correctCount: results.filter((result) => result.isCorrect).length,
    completed: lesson.questions.length > 0 && results.length === lesson.questions.length,
  };
}

function createFeedback(question, selectedIndex) {
  const correctAnswer = question.options[question.correctIndex];
  const completedSentence = question.sentence
    .replace("___", correctAnswer === "—" ? "" : correctAnswer)
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (letter) => letter.toUpperCase());
  return {
    questionId: question.id,
    selectedIndex,
    isCorrect: selectedIndex === question.correctIndex,
    correctIndex: question.correctIndex,
    correctAnswer,
    explanation: question.explanation,
    completedSentence,
  };
}

function createAttempt() {
  return { index: 0, selected: null, answers: [], feedbacks: [], status: "answering", error: "", evaluation: null, reviewing: false };
}

function createGrammarState(lessons) {
  const activeTopicId = lessons[0].id;
  return { lessons, activeTopicId, attempts: { [activeTopicId]: createAttempt() } };
}

function getLesson(state) {
  return state.lessons.find((lesson) => lesson.id === state.activeTopicId);
}

function grammarReducer(state, action) {
  const lesson = getLesson(state);
  const attempt = state.attempts[state.activeTopicId];
  const question = lesson.questions[attempt.index];
  if (action.type === "SELECT_TOPIC") {
    if (attempt.status === "saving" || action.id === lesson.id || !state.lessons.some((item) => item.id === action.id)) return state;
    return { ...state, activeTopicId: action.id, attempts: { ...state.attempts, [action.id]: state.attempts[action.id] || createAttempt() } };
  }
  if (action.topicId && action.topicId !== lesson.id) return state;
  let next;
  switch (action.type) {
    case "SELECT_ANSWER":
      if (!question || attempt.status !== "answering" || !Number.isInteger(action.index) || action.index < 0 || action.index >= question.options.length) return state;
      next = { ...attempt, selected: action.index, error: "" };
      break;
    case "SAVE_START":
      if (!question || attempt.status !== "answering" || attempt.selected === null) return state;
      next = { ...attempt, status: "saving", error: "" };
      break;
    case "SAVE_SUCCESS":
      if (!question || attempt.status !== "saving" || action.result.questionId !== question.id || action.result.selectedIndex !== attempt.selected) return state;
      next = { ...attempt, answers: [...attempt.answers, attempt.selected], feedbacks: [...attempt.feedbacks, action.result], status: "feedback", error: "" };
      break;
    case "SAVE_FAILED":
      if (attempt.status !== "saving") return state;
      next = { ...attempt, status: "answering", error: action.message };
      break;
    case "NEXT_QUESTION":
      if (attempt.status !== "feedback" || attempt.index + 1 >= lesson.questions.length) return state;
      next = { ...attempt, index: attempt.index + 1, selected: null, status: "answering", error: "" };
      break;
    case "FINISH_TOPIC": {
      if (attempt.status !== "feedback" || !lesson.questions.length || attempt.answers.length !== lesson.questions.length) return state;
      const correctCount = attempt.feedbacks.filter((result) => result.isCorrect).length;
      next = { ...attempt, status: "summary", evaluation: { correctCount, totalQuestions: lesson.questions.length, results: [...attempt.feedbacks] } };
      break;
    }
    case "RESTART_TOPIC":
      if (attempt.status === "saving") return state;
      next = createAttempt();
      break;
    case "TOGGLE_REVIEW":
      if (attempt.status !== "summary") return state;
      next = { ...attempt, reviewing: !attempt.reviewing };
      break;
    default:
      return state;
  }
  return { ...state, attempts: { ...state.attempts, [lesson.id]: next } };
}

export default function GrammarPage() {
  return <GrammarShell><GrammarContent /></GrammarShell>;
}

function GrammarContent() {
  const { data: session, status } = useSession();
  const token = typeof session?.backendToken === "string" ? session.backendToken : "";
  const [catalog, setCatalog] = useState({ token: "", lessons: null, error: "" });
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    if (status !== "authenticated" || !token) return () => controller.abort();
    setCatalog({ token, lessons: null, error: "" });
    async function loadGrammarExercises() {
      try {
        const data = await requestJson("/exercises?type=grammar", { token, signal: controller.signal });
        const lessons = buildLessons(data);
        if (!controller.signal.aborted) setCatalog({ token, lessons, error: "" });
      } catch (error) {
        if (!controller.signal.aborted) setCatalog({ token, lessons: null, status: error?.status, error: requestMessage(error, "Não foi possível carregar os exercícios agora. Tente novamente.") });
      }
    }
    loadGrammarExercises();
    return () => controller.abort();
  }, [status, token, loadAttempt]);

  if (status === "loading") return <GrammarNotice title="Conferindo sua sessão…" message="Aguarde enquanto identificamos sua conta." />;
  if (status !== "authenticated" || !token) return <GrammarNotice title="Seu progresso acompanha você." message="Entre na sua conta para estudar e salvar seus resultados." onSignIn />;
  if (catalog.token !== token || catalog.lessons === null && !catalog.error) return <GrammarNotice title="Preparando seus tópicos…" message="Aguarde enquanto carregamos os exercícios." />;
  if (catalog.status === 401 || catalog.status === 403) return <GrammarNotice title="Vamos reconectar sua conta?" message="Entre novamente para carregar os exercícios e salvar seu progresso." onSignIn error />;
  if (catalog.error) return <GrammarNotice title="Vamos tentar carregar de novo?" message={catalog.error} onRetry={() => setLoadAttempt((attempt) => attempt + 1)} error />;
  return <GrammarPractice key={token} lessons={catalog.lessons} token={token} />;
}

function GrammarNotice({ title, message, onRetry, onSignIn = false, error = false }) {
  return <section className={styles.apiNotice} role={error ? "alert" : "status"}><span aria-hidden="true"><GrammarIcon type="book" /></span><h2>{title}</h2><p>{message}</p>{onSignIn ? <button type="button" className={styles.primaryButton} onClick={() => signIn(undefined, { callbackUrl: "/grammar" })}>Entrar na conta</button> : onRetry && <button type="button" className={styles.primaryButton} onClick={onRetry}>Tentar novamente</button>}</section>;
}

function GrammarPractice({ lessons: grammarLessons, token }) {
  const [state, dispatch] = useReducer(grammarReducer, grammarLessons, createGrammarState);
  const [progress, setProgress] = useState(null);
  const [progressError, setProgressError] = useState("");
  const [progressRetry, setProgressRetry] = useState(0);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [showExplanation, setShowExplanation] = useState(true);
  const lessonHeading = useRef(null);
  const questionHeading = useRef(null);
  const focusTarget = useRef(null);
  const requestRef = useRef(null);
  const lesson = getLesson(state);
  const attempt = state.attempts[lesson.id];
  const question = lesson.questions[attempt.index];
  const busy = attempt.status === "saving";
  const checked = attempt.status === "feedback";
  const feedback = attempt.feedbacks[attempt.index];
  const correct = feedback?.isCorrect === true;
  const totalGrammarQuestions = grammarLessons.reduce((total, item) => total + item.questions.length, 0);
  const completedCount = grammarLessons.filter((item) => getTopicProgress(item, progress).completed).length;
  const score = attempt.evaluation?.correctCount ?? 0;
  const lessonIndex = grammarLessons.findIndex((item) => item.id === lesson.id);
  const nextLesson = grammarLessons[(lessonIndex + 1) % grammarLessons.length];

  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    const controller = new AbortController();
    setProgress(null);
    setProgressError("");
    async function loadProgress() {
      try {
        const data = await requestJson(`${API_URL}/user-exercises/me`, { token, signal: controller.signal });
        const results = readProgress(data, grammarLessons);
        if (!controller.signal.aborted) setProgress(results);
      } catch (error) {
        if (!controller.signal.aborted) {
          if (error?.status === 401 || error?.status === 403) setSessionExpired(true);
          setProgressError(requestMessage(error, "Não foi possível carregar o progresso da sua conta. Tente novamente."));
        }
      }
    }
    loadProgress();
    return () => controller.abort();
  }, [grammarLessons, token, progressRetry]);

  useEffect(() => {
    if (!focusTarget.current) return;
    const heading = focusTarget.current === "lesson" ? lessonHeading.current : questionHeading.current;
    heading?.focus();
    focusTarget.current = null;
  }, [state.activeTopicId, attempt.index, attempt.status]);

  async function checkCurrentAnswer() {
    if (!question || attempt.status !== "answering" || attempt.selected === null || requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    const result = createFeedback(question, attempt.selected);
    const userAnswer = question.options[attempt.selected];
    dispatch({ type: "SAVE_START", topicId: lesson.id });
    try {
      const saved = await requestJson(`${API_URL}/user-exercises`, {
        token,
        signal: controller.signal,
        body: {
          exerciseId: question.id,
          type: "grammar",
          level: question.level,
          userAnswer,
          isCorrect: result.isCorrect,
          score: result.isCorrect ? 100 : 0,
        },
      });
      if (documentId(saved?.exerciseId) !== question.id || saved.type !== "grammar" || saved.userAnswer !== userAnswer || saved.isCorrect !== result.isCorrect) throw invalidResponse("invalid-save");
      if (!controller.signal.aborted) {
        setProgress((previous) => ({ ...previous, [question.id]: { ...saved, exerciseId: question.id } }));
        dispatch({ type: "SAVE_SUCCESS", topicId: lesson.id, result });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        if (error?.status === 401 || error?.status === 403) setSessionExpired(true);
        dispatch({ type: "SAVE_FAILED", topicId: lesson.id, message: requestMessage(error, "Não foi possível salvar sua resposta na conta. Sua alternativa foi mantida; tente novamente.") });
      }
    } finally {
      if (requestRef.current === controller) requestRef.current = null;
    }
  }

  function selectTopic(id) {
    if (id === lesson.id || requestRef.current) return;
    setShowExplanation(true);
    focusTarget.current = "lesson";
    dispatch({ type: "SELECT_TOPIC", id });
  }

  function nextQuestion() {
    if (requestRef.current || attempt.status !== "feedback") return;
    focusTarget.current = "question";
    dispatch({ type: attempt.index + 1 === lesson.questions.length ? "FINISH_TOPIC" : "NEXT_QUESTION" });
  }

  function restartTopic() {
    if (requestRef.current) return;
    focusTarget.current = "question";
    dispatch({ type: "RESTART_TOPIC" });
  }

  if (sessionExpired) return <GrammarNotice title="Vamos reconectar sua conta?" message="Entre novamente para acessar e salvar seu progresso." onSignIn error />;
  if (progressError) return <GrammarNotice title="Seu progresso não carregou." message={progressError} onRetry={() => setProgressRetry((value) => value + 1)} error />;
  if (progress === null) return <GrammarNotice title="Buscando seu progresso…" message="Estamos carregando os resultados salvos na sua conta." />;

  return (
    <>
      <div className={styles.overview}>
        <div><h2>Uma regra de cada vez.</h2><p>{grammarLessons.length} tópicos · {totalGrammarQuestions} questões para colocar o inglês em prática</p></div>
        <div className={styles.overallProgress}>
          <span><strong>{completedCount}</strong> / {grammarLessons.length} tópicos concluídos</span>
          <progress value={completedCount} max={grammarLessons.length} aria-label="Tópicos concluídos" />
        </div>
      </div>

      <div className={styles.workspace}>
        <aside className={styles.topicsPanel} aria-labelledby="grammar-topics-title">
          <div className={styles.topicsHeading}><span className={styles.sectionEyebrow}>Seu caminho de estudo</span><h2 id="grammar-topics-title">Explore os tópicos</h2><p>Escolha por onde começar.</p></div>
          <nav className={styles.topicList} aria-label="Tópicos de gramática">
            {grammarLessons.map((item, index) => {
              const active = lesson.id === item.id;
              const saved = getTopicProgress(item, progress);
              const draft = state.attempts[item.id];
              const inProgress = draft?.answers.length > 0 && draft.status !== "summary";
              return (
                <button type="button" key={item.id} className={`${styles.topicButton} ${active ? styles.topicActive : ""}`} onClick={() => selectTopic(item.id)} disabled={busy} aria-current={active ? "true" : undefined}>
                  <span className={`${styles.topicNumber} ${saved.completed ? styles.topicDone : ""}`} aria-hidden="true">{saved.completed ? <GrammarIcon type="check" /> : String(index + 1).padStart(2, "0")}</span>
                  <span className={styles.topicCopy}><strong lang="en">{item.title}</strong><span>{item.label}</span><small>{saved.completed ? `Concluído · acertos salvos: ${saved.correctCount}/${item.questions.length}` : saved.answeredCount > 0 ? `${saved.answeredCount}/${item.questions.length} respostas salvas` : inProgress ? "Em andamento" : `${item.questions.length} questões · ${item.level}`}</small></span>
                  <span className={styles.topicArrow} aria-hidden="true">→</span>
                </button>
              );
            })}
          </nav>
          <div className={styles.studyNote}><GrammarIcon type="bulb" /><p>Aprender a regra é o começo.<br /><strong>Usar é o que faz a diferença.</strong></p></div>
        </aside>

        <div className={styles.lessonWorkspace}>
          <section className={styles.lessonPanel} aria-labelledby="grammar-lesson-title">
            <div className={styles.lessonHeader}>
              <div className={styles.lessonHeading}><span className={styles.lessonIcon} aria-hidden="true"><GrammarIcon type="book" /></span><div><span className={styles.sectionEyebrow}>01 · Entenda a ideia</span><h2 id="grammar-lesson-title" tabIndex={-1} ref={lessonHeading}>{lesson.title}</h2></div></div>
              <span className={styles.levelTag}>Nível {lesson.level}</span>
            </div>
            <div className={styles.lessonLead}><h3>{lesson.headline}</h3><p>{lesson.explanation}</p></div>
            <button type="button" className={styles.disclosureButton} aria-expanded={showExplanation} aria-controls="grammar-explanation" onClick={() => setShowExplanation((visible) => !visible)}>{showExplanation ? "Recolher exemplos" : "Ver estrutura e exemplos"}<GrammarIcon type={showExplanation ? "up" : "down"} /></button>
            <div id="grammar-explanation" hidden={!showExplanation}>
              <div className={styles.patterns} aria-label="Estruturas do tópico">{lesson.patterns.map((pattern) => <span key={pattern}>{pattern}</span>)}</div>
              <div className={styles.exampleGrid}>{lesson.examples.map((example) => <div className={styles.exampleCard} key={example.english}><p lang="en">{example.english}</p><span>{example.portuguese}</span></div>)}</div>
              <div className={styles.lessonTip}><span aria-hidden="true"><GrammarIcon type="bulb" /></span><p><strong>Guarde esta ideia</strong>{lesson.tip}</p></div>
              <div className={styles.references}><span>Leitura complementar · British Council</span>{lesson.references.map((reference) => <a href={reference.url} target="_blank" rel="noopener noreferrer" key={reference.url}>{reference.title}<span aria-hidden="true">↗</span><span className={styles.srOnly}> (abre em nova aba)</span></a>)}</div>
            </div>
          </section>

          {lesson.questions.length === 0 ? (
            <section className={styles.practicePanel} aria-labelledby="grammar-empty-title"><span className={styles.sectionEyebrow}>02 · Encaixe as palavras</span><h2 id="grammar-empty-title">Exercícios em breve</h2><p className={styles.questionInstruction}>Este tópico ainda não tem exercícios disponíveis. Aproveite a explicação e explore os outros tópicos.</p></section>
          ) : attempt.status !== "summary" ? (
            <section className={styles.practicePanel} aria-labelledby="grammar-question-title" aria-busy={busy}>
              <div className={styles.practiceHeader}><div><span className={styles.sectionEyebrow}>02 · Encaixe as palavras</span><h2>Agora é com você.</h2></div><span className={styles.questionCount}>Questão <strong>{String(attempt.index + 1).padStart(2, "0")}</strong> / {String(lesson.questions.length).padStart(2, "0")}</span></div>
              <progress className={styles.questionProgress} value={attempt.answers.length} max={lesson.questions.length} aria-label="Questões respondidas neste tópico" />
              <form onSubmit={(event) => { event.preventDefault(); checkCurrentAnswer(); }}>
                <p className={styles.questionInstruction}>{question.instruction}</p>
                <h3 className={styles.questionSentence} id="grammar-question-title" tabIndex={-1} ref={questionHeading} lang="en">{question.sentence.split("___").map((part, index) => <span key={index}>{index > 0 && <span className={styles.sentenceBlank} aria-label="lacuna" lang="pt-BR">___</span>}{part}</span>)}</h3>
                <fieldset className={styles.options} disabled={checked || busy} key={question.id}>
                  <legend className={styles.srOnly}>{question.instruction} {question.sentence}</legend>
                  {question.options.map((option, index) => {
                    const selected = attempt.selected === index;
                    const isAnswer = checked && index === feedback.correctIndex;
                    const isWrong = checked && selected && !isAnswer;
                    return <label key={index} className={styles.optionLabel}><input className={styles.answerInput} type="radio" name={question.id} value={index} checked={selected} onChange={() => dispatch({ type: "SELECT_ANSWER", index })} /><span className={`${styles.choiceSurface} ${selected ? styles.choiceSelected : ""} ${isAnswer ? styles.choiceCorrect : ""} ${isWrong ? styles.choiceWrong : ""}`}><span className={styles.choiceLetter} aria-hidden="true">{String.fromCharCode(65 + index)}</span><span className={styles.choiceText} lang={option === "—" ? "pt-BR" : "en"}>{option === "—" ? "Sem artigo" : option}</span>{(isAnswer || isWrong) && <span className={styles.choiceStatus}><GrammarIcon type={isAnswer ? "check" : "close"} /><span className={styles.srOnly}>{isAnswer ? "Resposta correta" : "Sua resposta está incorreta"}</span></span>}</span></label>;
                  })}
                </fieldset>
                {attempt.error && <div className={styles.apiError} role="alert">{attempt.error}</div>}
                {checked && <div className={`${styles.feedback} ${correct ? styles.feedbackCorrect : styles.feedbackWrong}`} role="status"><span aria-hidden="true"><GrammarIcon type={correct ? "check-circle" : "bulb"} /></span><div><strong>{correct ? "Boa escolha!" : "Vamos entender essa?"}</strong><p>{feedback.explanation}</p><p className={styles.completedSentence} lang="en">{feedback.completedSentence}</p></div></div>}
                <div className={styles.questionFooter}><span>{checked ? "Leia a explicação antes de continuar." : "Escolha uma alternativa para conferir."}</span>{checked ? <button type="button" className={styles.primaryButton} onClick={nextQuestion} disabled={busy}>{attempt.index + 1 === lesson.questions.length ? "Ver resultado" : "Próxima questão"}<span aria-hidden="true">→</span></button> : <button type="submit" className={styles.primaryButton} disabled={attempt.selected === null || busy}>{attempt.status === "saving" ? "Salvando resposta…" : "Conferir resposta"}<span aria-hidden="true">→</span></button>}</div>
              </form>
            </section>
          ) : (
            <section className={styles.summaryPanel} aria-labelledby="grammar-summary-title">
              <span className={styles.sectionEyebrow}>Tópico concluído · {lesson.title}</span>
              <p className={styles.savedStatus} role="status">Respostas salvas na sua conta. Acertos nesta tentativa: {score}/{lesson.questions.length}.</p>
              <div className={styles.summaryIntro}><div className={styles.scoreRing} style={{ "--score": `${(score / lesson.questions.length) * 100}%` }} aria-label={`${score} acertos em ${lesson.questions.length} questões`}><div><strong>{score}</strong><span>de {lesson.questions.length}</span></div></div><div><h2 id="grammar-summary-title" tabIndex={-1} ref={questionHeading}>{score === lesson.questions.length ? "Você encaixou todas as peças!" : score / lesson.questions.length >= 0.6 ? "Sua base está ficando mais forte." : "Revisar também é aprender."}</h2><p>Você acertou {score} de {lesson.questions.length} questões neste tópico. Reveja as explicações ou pratique mais uma vez.</p></div></div>
              <div className={styles.summaryActions}><button type="button" className={styles.secondaryButton} onClick={restartTopic}>Praticar novamente</button><button type="button" className={styles.primaryButton} onClick={() => selectTopic(nextLesson.id)}>{lessonIndex + 1 === grammarLessons.length ? "Voltar ao primeiro tópico" : "Próximo tópico"}<span aria-hidden="true">→</span></button></div>
              <button type="button" className={styles.reviewButton} onClick={() => dispatch({ type: "TOGGLE_REVIEW" })} aria-expanded={attempt.reviewing} aria-controls="grammar-answer-review">{attempt.reviewing ? "Recolher revisão" : "Revisar minhas respostas"}<GrammarIcon type={attempt.reviewing ? "up" : "down"} /></button>
              <div id="grammar-answer-review" hidden={!attempt.reviewing} className={styles.reviewList}>{lesson.questions.map((item, index) => {
                const result = attempt.evaluation.results[index];
                const isCorrect = result.isCorrect;
                const selectedOption = item.options[result.selectedIndex];
                return <article key={item.id} className={styles.reviewItem}><div className={styles.reviewItemHeader}><span>Questão {String(index + 1).padStart(2, "0")}</span><strong className={isCorrect ? styles.reviewCorrect : styles.reviewWrong}><GrammarIcon type={isCorrect ? "check-circle" : "close"} />{isCorrect ? "Correta" : "Para revisar"}</strong></div><h3 lang="en">{item.sentence}</h3><p>Sua resposta: <strong>{selectedOption === "—" ? "Sem artigo" : selectedOption}</strong>{!isCorrect && <> · Resposta correta: <strong>{result.correctAnswer === "—" ? "Sem artigo" : result.correctAnswer}</strong></>}</p><p className={styles.reviewExplanation}>{result.explanation}</p></article>;
              })}</div>
            </section>
          )}
        </div>
      </div>
      <p className={styles.accountNote} role="status">{completedCount === grammarLessons.length ? "Você concluiu todos os tópicos. Seu progresso está salvo na sua conta." : "Cada resposta conferida é salva na sua conta."}</p>
    </>
  );
}

function GrammarIcon({ type }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {type === "book" && <><path d="M12 5C9 3 5 3 2 4v16c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1v16M6 8h2M6 12h2M16 8h2M16 12h2" /></>}
    {type === "bulb" && <><path d="M8 15a7 7 0 1 1 8 0l-1 2H9l-1-2ZM9 20h6M10 23h4M12 4v3M9 7l3 3 3-3M12 10v7" /></>}
    {type === "check" && <path d="m5 12 4 4L19 6" />}
    {type === "check-circle" && <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>}
    {type === "close" && <><path d="m7 7 10 10M17 7 7 17" /></>}
    {type === "up" && <path d="m6 15 6-6 6 6" />}
    {type === "down" && <path d="m6 9 6 6 6-6" />}
  </svg>;
}

function GrammarShell({ children }) {
  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#grammar-content">Ir para o conteúdo</a>
      <header className={styles.siteHeader}>
        <div className={styles.headerInner}>
          <Link href="/home" className={styles.logoLink} aria-label="ChatEP — início">
            <img src="/images/chatep-logo-light.png" alt="ChatEP" className={styles.logo} />
          </Link>
          <Link href="/practice" className={styles.backButton}><span aria-hidden="true">←</span> Voltar para a prática</Link>
        </div>
      </header>
      <main className={styles.pageInner} id="grammar-content">
        <section className={styles.hero} aria-labelledby="grammar-title">
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>Grammar · Estruturas do inglês</span>
            <h1 id="grammar-title">Cada regra, uma nova possibilidade.</h1>
            <p>Entenda as estruturas e encontre mais confiança para se expressar.</p>
          </div>
          <div className={styles.heroArtwork} aria-hidden="true"><GrammarArtwork /></div>
        </section>
        {children}
      </main>
    </div>
  );
}

function GrammarArtwork() {
  return (
    <svg viewBox="0 0 260 160" fill="none" focusable="false">
      <circle cx="138" cy="80" r="70" stroke="#7773AE" strokeOpacity=".35" strokeDasharray="4 8" />
      <g transform="rotate(-8 129 77)">
        <rect x="77" y="23" width="119" height="124" rx="14" fill="#121044" />
        <rect x="68" y="15" width="119" height="124" rx="14" fill="#F7F7FC" />
        <text x="90" y="59" fill="#1E1B65" fontSize="30" fontFamily="Arial, sans-serif" letterSpacing="-2">Aa</text>
        <path d="M92 78h68M92 94h43M92 110h59" stroke="#C3C4DD" strokeWidth="5" strokeLinecap="round" />
        <rect x="147" y="39" width="22" height="22" rx="6" fill="#E6E4F5" />
        <path d="m153 50 4 4 7-8" stroke="#1E1B65" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(8 185 106)">
        <rect x="143" y="91" width="82" height="45" rx="11" fill="#121044" />
        <rect x="137" y="85" width="82" height="45" rx="11" fill="#C8102E" />
        <path d="M152 100h24M152 110h34M191 100l5 5-5 5" stroke="#FFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M44 52h12M50 46v12" stroke="#E52C49" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="213" cy="34" r="4" fill="#E52C49" />
      <path d="M45 116c-4 5-4 10 1 14" stroke="#ADAAD6" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
