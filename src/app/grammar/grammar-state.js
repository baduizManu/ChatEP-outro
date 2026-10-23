export function createAttempt() {
  return { index: 0, selected: null, answers: [], feedbacks: [], status: "answering", error: "", evaluation: null, reviewing: false };
}

export function createGrammarState(lessons) {
  const id = lessons[0]?.id || null;
  return { lessons, activeTopicId: id, attempts: id ? { [id]: createAttempt() } : {} };
}

export function getLesson(state, id = state.activeTopicId) {
  return state.lessons.find((lesson) => lesson.id === id);
}

function updateAttempt(state, attempt) {
  return { ...state, attempts: { ...state.attempts, [state.activeTopicId]: attempt } };
}

export function grammarReducer(state, action) {
  if (action.type === "SELECT_TOPIC") {
    if (!getLesson(state, action.id) || action.id === state.activeTopicId) return state;
    const current = state.attempts[state.activeTopicId];
    if (current?.status === "checking" || current?.status === "evaluating") return state;
    return { ...state, activeTopicId: action.id, attempts: { ...state.attempts, [action.id]: state.attempts[action.id] || createAttempt() } };
  }
  const lesson = getLesson(state);
  const attempt = state.attempts[state.activeTopicId];
  if (!lesson || !attempt) return state;
  const question = lesson.questions[attempt.index];
  if (action.topicId && action.topicId !== lesson.id) return state;

  switch (action.type) {
    case "SELECT_ANSWER":
      if (attempt.status !== "answering" || !Number.isInteger(action.index) || action.index < 0 || action.index >= question.options.length) return state;
      return updateAttempt(state, { ...attempt, selected: action.index, error: "" });
    case "CHECK_START":
      if (attempt.status !== "answering" || attempt.selected === null) return state;
      return updateAttempt(state, { ...attempt, status: "checking", error: "" });
    case "CHECK_SUCCESS":
      if (attempt.status !== "checking" || action.result.questionId !== question.id || action.result.selectedIndex !== attempt.selected) return state;
      return updateAttempt(state, { ...attempt, answers: [...attempt.answers, attempt.selected], feedbacks: [...attempt.feedbacks, action.result], status: "feedback", error: "" });
    case "NEXT_QUESTION":
      if (attempt.status !== "feedback" || attempt.index + 1 >= lesson.questions.length) return state;
      return updateAttempt(state, { ...attempt, index: attempt.index + 1, selected: null, status: "answering", error: "" });
    case "EVALUATE_START":
      if (attempt.status !== "feedback" || attempt.answers.length !== lesson.questions.length) return state;
      return updateAttempt(state, { ...attempt, status: "evaluating", error: "" });
    case "EVALUATE_SUCCESS":
      if (attempt.status !== "evaluating" || action.result.topicId !== lesson.id) return state;
      return updateAttempt(state, { ...attempt, status: "summary", evaluation: action.result, error: "" });
    case "REQUEST_FAILED":
      if (attempt.status !== "checking" && attempt.status !== "evaluating") return state;
      return updateAttempt(state, { ...attempt, status: attempt.status === "checking" ? "answering" : "feedback", error: action.message });
    case "RESTART_TOPIC":
      if (attempt.status === "checking" || attempt.status === "evaluating") return state;
      return updateAttempt(state, createAttempt());
    case "TOGGLE_REVIEW":
      if (attempt.status !== "summary") return state;
      return updateAttempt(state, { ...attempt, reviewing: !attempt.reviewing });
    default:
      return state;
  }
}

