"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import styles from "./reading.module.css";
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function ReadingPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [exercises, setExercises] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    async function loadReadingExercises() {
      const res = await fetch("/exercises?type=reading");
      const data = await res.json();
      setExercises(data);
    }

    loadReadingExercises();
  }, []);

  if (exercises.length === 0) {
    return <p>Carregando...</p>;
  }

  const exercise = exercises[currentIndex];
  const { _id, text, options, correctAnswer, level } = exercise;

  const handleSelect = (index) => {
    if (!submitted) setSelected(index);
  };

  const handleSubmit = async () => {
    if (selected === null) return;

    const isCorrect = selected === correctAnswer;
    setSubmitted(true);

    if (!session?.backendToken) {
      console.warn("Usuário não autenticado");
      return;
    }

    await fetch(`${API_URL}/user-exercises`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.backendToken}`,
      },
      body: JSON.stringify({
        exerciseId: _id,
        type: "reading",
        level,
        userAnswer: options[selected],
        isCorrect,
        score: isCorrect ? 1 : 0,
      }),
    });
  };

  const handleNextExercise = () => {
    setSelected(null);
    setSubmitted(false);

    setCurrentIndex((prev) => (prev + 1 < exercises.length ? prev + 1 : 0));
  };

  return (
    <div className={styles.container}>
      <header className={styles.desktopHeader}>
        <div className={styles.headerInner}>
          <Link href="/home" className={styles.brand} aria-label="ChatEP — início">
            <img src="/images/chatep-logo-light.png" alt="ChatEP" />
          </Link>
          <Link href="/home" className={styles.homeLink}>
            <span aria-hidden="true">←</span> Voltar ao início
          </Link>
        </div>
      </header>

      <main className={styles.pageInner}>
        <section className={styles.intro} aria-labelledby="reading-title">
          <div className={styles.introCopy}>
            <p className={styles.eyebrow}>Reading · Leitura e interpretação</p>
            <h1 id="reading-title">Leia. Entenda. Vá além.</h1>
            <p className={styles.introDescription}>
              Observe as ideias do texto e escolha a alternativa que faz sentido.
            </p>
          </div>
          <div className={styles.exerciseMeta}>
            <span className={styles.metaLabel}>Exercício atual</span>
            <strong className={styles.exerciseCount}>
              {String(currentIndex + 1).padStart(2, "0")}
              <span> / {String(exercises.length).padStart(2, "0")}</span>
            </strong>
            <div className={styles.progressTrack} aria-hidden="true">
              <span
                style={{ width: `${((currentIndex + 1) / exercises.length) * 100}%` }}
              />
            </div>
            {level && <span className={styles.levelBadge}>Nível {level}</span>}
          </div>
        </section>

        <div className={styles.workspace}>
          <section className={styles.textBox} aria-label="Texto para leitura">
            <div className={styles.panelHeader}>
              <span className={styles.bookBadge} aria-hidden="true">
                <BookIcon />
              </span>
              <div>
                <span className={styles.sectionLabel}>01 · Leia com atenção</span>
                <h2>Texto para leitura</h2>
              </div>
            </div>
            <p className={styles.passage}>{text}</p>
            <div className={styles.readingHint}>
              <span className={styles.hintMark} aria-hidden="true">Aa</span>
              <p>
                <strong>Leia no seu ritmo</strong>
                <span>Observe quem aparece no texto, o que acontece e a ideia principal.</span>
              </p>
            </div>
          </section>

          <section className={styles.answerPanel} aria-label="Alternativas e resposta">
            <div className={styles.answerHeader}>
              <span className={styles.sectionLabel}>02 · Interprete</span>
              <h2>O que você entendeu?</h2>
              <p>Escolha a alternativa que melhor representa o texto.</p>
            </div>

            <div className={styles.optionsBox}>
              {options.map((option, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSelect(index)}
                  aria-pressed={selected === index}
                  className={`${styles.option}
                    ${selected === index ? styles.selected : ""}
                    ${submitted && index === correctAnswer ? styles.correct : ""}
                    ${
                      submitted && selected === index && index !== correctAnswer
                        ? styles.wrong
                        : ""
                    }`}
                  disabled={submitted}
                >
                  <strong className={styles.optionLetter}>{String.fromCharCode(65 + index)}</strong>{" "}
                  <span className={styles.optionContent}>
                    {option}
                    {submitted && index === correctAnswer && (
                      <span className={styles.optionState}>Resposta correta</span>
                    )}
                    {submitted && selected === index && index !== correctAnswer && (
                      <span className={styles.optionState}>Sua resposta</span>
                    )}
                  </span>
                  <span className={styles.optionIndicator} aria-hidden="true">
                    {(selected === index || (submitted && index === correctAnswer)) && (
                      <ResultIcon correct={!submitted || index === correctAnswer} />
                    )}
                  </span>
                </button>
              ))}
            </div>

            {!submitted && (
              <p className={styles.selectionHint}>
                {selected === null
                  ? "Selecione uma alternativa para conferir sua resposta."
                  : `Alternativa ${String.fromCharCode(65 + selected)} selecionada. Confira quando estiver pronto.`}
              </p>
            )}

            <div
              className={`${styles.actionRow} ${submitted ? styles.submittedActions : ""}`}
              style={{ display: "flex", gap: "12px" }}
            >
              <button
                className={styles.submitButton}
                onClick={handleSubmit}
                disabled={selected === null || submitted}
              >
                <span className={styles.mobileCopy}>{submitted ? "ENVIADO" : "ENVIAR"}</span>
                <span className={styles.desktopCopy}>
                  {submitted ? "Resposta conferida" : "Conferir resposta"}
                  <ArrowRightIcon />
                </span>
              </button>

              {submitted && (
                <button onClick={handleNextExercise} className={styles.primaryButton}>
                  Próximo exercício
                  <span className={styles.desktopCopy} aria-hidden="true"><ArrowRightIcon /></span>
                </button>
              )}
            </div>

            {submitted && (
              <>
                <p className={styles.feedback}>
                  {selected === correctAnswer
                    ? "✅ Resposta correta!"
                    : "❌ Resposta incorreta."}
                </p>
                <div
                  className={`${styles.desktopFeedback} ${selected === correctAnswer ? styles.feedbackCorrect : styles.feedbackWrong}`}
                  role="status"
                >
                  <span className={styles.feedbackIcon} aria-hidden="true">
                    <ResultIcon correct={selected === correctAnswer} />
                  </span>
                  <div>
                    <h3>{selected === correctAnswer ? "Boa leitura!" : "Vamos reler com atenção?"}</h3>
                    <p>
                      {selected === correctAnswer
                        ? "Sua alternativa está correta. Continue praticando!"
                        : "Compare sua escolha com a alternativa correta e releia o texto."}
                    </p>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>

        <button
          className={styles.backButton}
          onClick={() => (window.location.href = "/home")}
        >
          ← Voltar para Home
        </button>
      </main>
    </div>
  );
}

function BookIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5.5C8.5 3.6 5.4 3.8 2.5 5v15c3-1.3 6.4-1.4 9.5.5 3.1-1.9 6.5-1.8 9.5-.5V5c-2.9-1.2-6-1.4-9.5.5Z" />
      <path d="M12 5.5v15M6 8.5l2.5.3M6 12l2.5.3M15.5 8.8l2.5-.3M15.5 12.3 18 12" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

function ResultIcon({ correct }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {correct ? <path d="m5 12 4 4L19 6" /> : <path d="m7 7 10 10M17 7 7 17" />}
    </svg>
  );
}
