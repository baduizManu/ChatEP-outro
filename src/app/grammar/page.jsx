"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { checkGrammarAnswer, evaluateGrammarTopic, getGrammarLesson, getGrammarProgress, getGrammarTopics, grammarRequestMessage } from "./lessons";
import { createGrammarState, getLesson, grammarReducer } from "./grammar-state";
import styles from "./grammar.module.css";

export default function GrammarPage() {
  const { data: session, status } = useSession();
  const token = typeof session?.backendToken === "string" ? session.backendToken : "";
  const [lessons, setLessons] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLessons(null);
    setLoadError("");
    if (status !== "authenticated" || !token) return () => controller.abort();
    async function load() {
      try {
        const topics = await getGrammarTopics(controller.signal);
        const data = await Promise.all(topics.map((topic) => getGrammarLesson(topic, controller.signal)));
        if (!controller.signal.aborted) setLessons(data);
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(grammarRequestMessage(error, "Não foi possível carregar os tópicos agora. Tente novamente."));
          controller.abort();
        }
      }
    }
    load();
    return () => controller.abort();
  }, [loadAttempt, status, token]);

  if (status === "loading") return <GrammarNotice title="Conferindo sua sessão…" message="Aguarde enquanto identificamos sua conta." />;
  if (status !== "authenticated" || !token) return <GrammarNotice title="Seu progresso acompanha você." message="Entre na sua conta para estudar e salvar seus resultados." onSignIn />;
  if (loadError) return <GrammarNotice title="Vamos tentar carregar de novo?" message={loadError} onRetry={() => setLoadAttempt((attempt) => attempt + 1)} error />;
  if (lessons === null) return <GrammarNotice title="Preparando seus tópicos…" message="Aguarde enquanto carregamos as explicações e os exercícios." />;
  if (lessons.length === 0) return <GrammarNotice title="Novos tópicos estão a caminho." message="Ainda não há conteúdo disponível nesta seção." onRetry={() => setLoadAttempt((attempt) => attempt + 1)} />;
  return <GrammarPractice key={token} lessons={lessons} token={token} />;
}

function GrammarNotice({ title, message, onRetry, onSignIn = false, error = false }) {
  return <section className={styles.apiNotice} role={error ? "alert" : "status"}><span aria-hidden="true"><GrammarIcon type="book" /></span><h2>{title}</h2><p>{message}</p>{onSignIn ? <button type="button" className={styles.primaryButton} onClick={() => signIn(undefined, { callbackUrl: "/grammar" })}>Entrar na conta</button> : onRetry && <button type="button" className={styles.primaryButton} onClick={onRetry}>Tentar novamente</button>}</section>;
}

function GrammarPractice({ lessons: grammarLessons, token }) {
  const [state, dispatch] = useReducer(grammarReducer, grammarLessons, createGrammarState);
  const totalGrammarQuestions = grammarLessons.reduce((total, lesson) => total + lesson.questions.length, 0);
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
  const busy = attempt.status === "checking" || attempt.status === "evaluating";
  const checked = attempt.status === "feedback" || attempt.status === "evaluating";
  const feedback = attempt.feedbacks[attempt.index];
  const correct = feedback?.isCorrect === true;
  const completedCount = Object.keys(progress || {}).length;
  const score = attempt.evaluation?.correctCount ?? 0;
  const lessonIndex = grammarLessons.findIndex((item) => item.id === lesson.id);
  const nextLesson = grammarLessons[(lessonIndex + 1) % grammarLessons.length];

  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    const controller = new AbortController();
    setProgress(null);
    setProgressError("");
    async function load() {
      try {
        const results = await getGrammarProgress(grammarLessons, token, controller.signal);
        if (!controller.signal.aborted) setProgress(results);
      } catch (error) {
        if (!controller.signal.aborted) {
          if (error?.status === 401 || error?.status === 403) setSessionExpired(true);
          setProgressError(grammarRequestMessage(error, "Não foi possível carregar o progresso da sua conta. Tente novamente."));
        }
      }
    }
    load();
    return () => controller.abort();
  }, [grammarLessons, token, progressRetry]);

  useEffect(() => {
    if (!focusTarget.current) return;
    const heading = focusTarget.current === "lesson" ? lessonHeading.current : questionHeading.current;
    heading?.focus();
    focusTarget.current = null;
  }, [state.activeTopicId, attempt.index, attempt.status]);

  async function runRequest(startType, successType, operation, message) {
    if (requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    dispatch({ type: startType, topicId: lesson.id });
    try {
      const result = await operation(controller.signal);
      if (!controller.signal.aborted) {
        if (successType === "EVALUATE_SUCCESS") {
          focusTarget.current = "question";
          setProgress((previous) => ({ ...previous, [lesson.id]: result.progress }));
        }
        dispatch({ type: successType, topicId: lesson.id, result });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        if (error?.status === 401 || error?.status === 403) setSessionExpired(true);
        dispatch({ type: "REQUEST_FAILED", topicId: lesson.id, message: grammarRequestMessage(error, message) });
      }
    } finally {
      if (requestRef.current === controller) requestRef.current = null;
    }
  }

  function checkCurrentAnswer() {
    if (attempt.status !== "answering" || attempt.selected === null) return;
    runRequest("CHECK_START", "CHECK_SUCCESS", (signal) => checkGrammarAnswer(lesson, question, attempt.selected, signal), "Não foi possível conferir sua resposta. Sua alternativa foi mantida; tente novamente.");
  }

  function selectTopic(id) {
    if (id === lesson.id || requestRef.current) return;
    setShowExplanation(true);
    focusTarget.current = "lesson";
    dispatch({ type: "SELECT_TOPIC", id });
  }

  function nextQuestion() {
    if (requestRef.current || attempt.status !== "feedback") return;
    if (attempt.index + 1 === lesson.questions.length) {
      runRequest("EVALUATE_START", "EVALUATE_SUCCESS", (signal) => evaluateGrammarTopic(lesson, attempt.answers, token, signal), "Não foi possível confirmar o salvamento na sua conta. Suas respostas foram mantidas; tente novamente.");
      return;
    }
    focusTarget.current = "question";
    dispatch({ type: "NEXT_QUESTION" });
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
              const saved = progress[item.id];
              const draft = state.attempts[item.id];
              const inProgress = draft?.answers.length > 0 && draft.status !== "summary";
              return (
                <button type="button" key={item.id} className={`${styles.topicButton} ${active ? styles.topicActive : ""}`} onClick={() => selectTopic(item.id)} disabled={busy} aria-current={active ? "true" : undefined}>
                  <span className={`${styles.topicNumber} ${saved ? styles.topicDone : ""}`} aria-hidden="true">{saved ? <GrammarIcon type="check" /> : String(index + 1).padStart(2, "0")}</span>
                  <span className={styles.topicCopy}><strong lang="en">{item.title}</strong><span>{item.label}</span><small>{saved ? `Concluído · melhor: ${saved.bestScore}/${item.questions.length}` : inProgress ? "Em andamento" : `${item.questions.length} questões · ${item.level}`}</small></span>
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

          {attempt.status !== "summary" ? (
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
                <div className={styles.questionFooter}><span>{checked ? "Leia a explicação antes de continuar." : "Escolha uma alternativa para conferir."}</span>{checked ? <button type="button" className={styles.primaryButton} onClick={nextQuestion} disabled={busy}>{attempt.status === "evaluating" ? "Salvando progresso…" : attempt.index + 1 === lesson.questions.length ? "Ver resultado" : "Próxima questão"}<span aria-hidden="true">→</span></button> : <button type="submit" className={styles.primaryButton} disabled={attempt.selected === null || busy}>{attempt.status === "checking" ? "Conferindo resposta…" : "Conferir resposta"}<span aria-hidden="true">→</span></button>}</div>
              </form>
            </section>
          ) : (
            <section className={styles.summaryPanel} aria-labelledby="grammar-summary-title">
              <span className={styles.sectionEyebrow}>Tópico concluído · {lesson.title}</span>
              <p className={styles.savedStatus} role="status">Progresso salvo na sua conta. Melhor resultado: {attempt.evaluation.progress.bestScore}/{lesson.questions.length}.</p>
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
      <p className={styles.accountNote} role="status">{completedCount === grammarLessons.length ? "Você concluiu todos os tópicos. Seu progresso está salvo na sua conta." : "Conclua um tópico para salvar seu resultado na sua conta."}</p>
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
