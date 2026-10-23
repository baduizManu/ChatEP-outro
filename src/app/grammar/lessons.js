const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/+$/, "");

export class GrammarApiError extends Error {
  constructor(code, status = null) {
    super(code);
    this.name = "GrammarApiError";
    this.code = code;
    this.status = status;
  }
}

function requireValue(condition) {
  if (!condition) throw new GrammarApiError("invalid-response");
}

function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

async function request(path, { signal, body, token } = {}) {
  const controller = new AbortController();
  let timedOut = false;
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  else signal?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, 20000);
  try {
    const response = await fetch(`${API_URL}/grammar${path}`, {
      method: body === undefined ? "GET" : "POST",
      cache: "no-store",
      signal: controller.signal,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (!response.ok) throw new GrammarApiError("http-error", response.status);
    return await response.json();
  } catch (error) {
    if (timedOut && !signal?.aborted) throw new GrammarApiError("timeout");
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}

export async function getGrammarTopics(signal) {
  const data = await request("/topics", { signal });
  requireValue(Array.isArray(data));
  const ids = new Set();
  return data.map((topic) => {
    requireValue(topic && isText(topic.id) && !ids.has(topic.id) && isText(topic.title) && isText(topic.label) && isText(topic.level) && Number.isInteger(topic.questionCount) && topic.questionCount > 0);
    ids.add(topic.id);
    return { id: topic.id, title: topic.title, label: topic.label, level: topic.level, questionCount: topic.questionCount };
  });
}

export async function getGrammarLesson(topic, signal) {
  const data = await request(`/topics/${encodeURIComponent(topic.id)}`, { signal });
  requireValue(data && data.id === topic.id && isText(data.title) && isText(data.label) && isText(data.level) && isText(data.headline) && isText(data.explanation) && isText(data.tip));
  requireValue(Array.isArray(data.patterns) && data.patterns.every(isText));
  requireValue(Array.isArray(data.examples) && data.examples.every((item) => item && isText(item.english) && isText(item.portuguese)));
  requireValue(Array.isArray(data.references) && data.references.every((item) => {
    if (!item || !isText(item.title) || !isText(item.url)) return false;
    try { return ["http:", "https:"].includes(new URL(item.url).protocol); } catch { return false; }
  }));
  requireValue(Array.isArray(data.questions) && data.questions.length === topic.questionCount);
  const ids = new Set();
  const questions = data.questions.map((question) => {
    requireValue(question && isText(question.id) && !ids.has(question.id) && isText(question.instruction) && isText(question.sentence) && Array.isArray(question.options) && question.options.length >= 2 && question.options.every(isText));
    ids.add(question.id);
    return { id: question.id, instruction: question.instruction, sentence: question.sentence, options: [...question.options] };
  });
  return { id: data.id, title: data.title, label: data.label, level: data.level, headline: data.headline, explanation: data.explanation, tip: data.tip, patterns: [...data.patterns], examples: data.examples.map((item) => ({ english: item.english, portuguese: item.portuguese })), references: data.references.map((item) => ({ title: item.title, url: item.url })), questions };
}

function parseFeedback(data, question, selectedIndex) {
  requireValue(data && data.questionId === question.id && data.selectedIndex === selectedIndex && typeof data.isCorrect === "boolean" && Number.isInteger(data.correctIndex) && data.correctIndex >= 0 && data.correctIndex < question.options.length && data.correctAnswer === question.options[data.correctIndex] && isText(data.explanation) && isText(data.completedSentence));
  requireValue(data.isCorrect === (selectedIndex === data.correctIndex));
  return { questionId: data.questionId, selectedIndex: data.selectedIndex, isCorrect: data.isCorrect, correctIndex: data.correctIndex, correctAnswer: data.correctAnswer, explanation: data.explanation, completedSentence: data.completedSentence };
}

export async function checkGrammarAnswer(lesson, question, selectedIndex, signal) {
  const data = await request(`/topics/${encodeURIComponent(lesson.id)}/check-answer`, { signal, body: { questionId: question.id, selectedIndex } });
  return parseFeedback(data, question, selectedIndex);
}

function requireToken(token) {
  if (!isText(token)) throw new GrammarApiError("authentication-required", 401);
}

function parseProgress(data, lesson) {
  requireValue(data && data.topicId === lesson.id && data.completed === true && data.totalQuestions === lesson.questions.length && Number.isInteger(data.bestScore) && data.bestScore >= 0 && data.bestScore <= data.totalQuestions && isText(data.completedAt) && Number.isFinite(Date.parse(data.completedAt)));
  return { topicId: data.topicId, completed: true, bestScore: data.bestScore, totalQuestions: data.totalQuestions, completedAt: data.completedAt };
}

export async function getGrammarProgress(lessons, token, signal) {
  requireToken(token);
  const data = await request("/progress", { token, signal });
  requireValue(data && Array.isArray(data.results));
  const progress = {};
  for (const item of data.results) {
    const lesson = lessons.find((entry) => entry.id === item?.topicId);
    requireValue(lesson && !Object.hasOwn(progress, lesson.id));
    progress[lesson.id] = parseProgress(item, lesson);
  }
  return progress;
}

export async function evaluateGrammarTopic(lesson, answers, token, signal) {
  requireToken(token);
  const data = await request(`/topics/${encodeURIComponent(lesson.id)}/evaluate`, { token, signal, body: { answers: lesson.questions.map((question, index) => ({ questionId: question.id, selectedIndex: answers[index] })) } });
  requireValue(data && data.topicId === lesson.id && data.totalQuestions === lesson.questions.length && Number.isInteger(data.correctCount) && data.correctCount >= 0 && data.correctCount <= data.totalQuestions && data.incorrectCount === data.totalQuestions - data.correctCount && Number.isFinite(data.percentage) && data.percentage >= 0 && data.percentage <= 100 && Array.isArray(data.results) && data.results.length === data.totalQuestions);
  const byId = new Map(data.results.map((item) => [item?.questionId, item]));
  requireValue(byId.size === data.totalQuestions);
  const results = lesson.questions.map((question, index) => parseFeedback(byId.get(question.id), question, answers[index]));
  requireValue(results.filter((result) => result.isCorrect).length === data.correctCount);
  const progress = parseProgress(data.progress, lesson);
  requireValue(progress.bestScore >= data.correctCount);
  return { topicId: data.topicId, totalQuestions: data.totalQuestions, correctCount: data.correctCount, incorrectCount: data.incorrectCount, percentage: data.percentage, results, progress };
}

export function grammarRequestMessage(error, fallback) {
  if (error?.code === "timeout") return "A resposta demorou mais que o esperado. Tente novamente.";
  if (error?.status === 401 || error?.status === 403) return "Sua sessão não pôde ser autorizada. Entre novamente para acessar o progresso da sua conta.";
  return fallback;
}
