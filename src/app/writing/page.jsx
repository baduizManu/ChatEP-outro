"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import styles from "./exercises/writing.module.css";
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function WritingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(null);

  const [exercises, setExercises] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    async function loadWritingExercises() {
      const res = await fetch(`${API_URL}/exercises?type=writing`);
      const data = await res.json();
      setExercises(data);
    }

    loadWritingExercises();
  }, []);

  if (exercises.length === 0) {
    return <p>Carregando...</p>;
  }

  const exercise = exercises[currentIndex];
  const { task, translations, _id, level } = exercise;

  const normalize = (str) => str.trim().toLowerCase();

  const handleSubmit = async () => {
    if (!session?.backendToken) return;

    const correct = translations.some(
      (t) => normalize(t) === normalize(text)
    );

    const payload = {
      exerciseId: _id,
      type: "writing",
      level,
      userAnswer: text,
      isCorrect: correct,
      score: correct ? 1 : 0,
    };

    await fetch(`${API_URL}/user-exercises`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.backendToken}`,
      },
      body: JSON.stringify(payload),
    });

    setIsCorrect(correct);
    setSubmitted(true);
  };

  const handleRetry = () => {
    setText("");
    setSubmitted(false);
    setIsCorrect(null);
  };

  const handleNextExercise = () => {
    setCurrentIndex((prev) => (prev + 1 < exercises.length ? prev + 1 : 0));
    setText("");
    setSubmitted(false);
    setIsCorrect(null);
  };

  return (
    <div className={styles.container}>
      <div className={styles.textBox} aria-label="Desafio de escrita">
        <div className={styles.taskHeader}>
          <span className={styles.taskIcon} aria-hidden="true"><WritingIcon /></span>
          <div>
            <span className={styles.sectionLabel}>01 · Leia o desafio</span>
            <h2>Uma situação, uma frase.</h2>
          </div>
        </div>
        <p className={styles.taskText}>{task}</p>
        <div className={styles.taskFooter}>
          <p>Observe o contexto e escreva sua resposta em inglês.</p>
          <div className={styles.exerciseMeta}>
            <span>Exercício <strong>{String(currentIndex + 1).padStart(2, "0")}</strong> / {String(exercises.length).padStart(2, "0")}</span>
            {level && <span className={styles.levelBadge}>Nível {level}</span>}
          </div>
        </div>
      </div>

      <section className={styles.editorPanel} aria-label="Sua resposta">
        <div className={styles.editorHeader}>
          <span className={styles.sectionLabel}>02 · Escreva em inglês</span>
          <h2>Como você diria isso?</h2>
          <p>Use o espaço abaixo para construir sua frase.</p>
        </div>

        <textarea
          className={styles.textArea}
          aria-label="Sua resposta em inglês"
          placeholder="Digite aqui seu texto..."
          value={text}
          disabled={submitted}
          onChange={(e) => setText(e.target.value)}
        />

        <div className={styles.editorFooter}>
          <span>{submitted ? "Resposta enviada" : "Escreva no seu ritmo"}</span>
          <span>{text.length} {text.length === 1 ? "caractere" : "caracteres"}</span>
        </div>

        {submitted && (
          <div className={`${styles.resultNotice} ${isCorrect ? styles.noticeCorrect : styles.noticeWrong}`} role="status">
            <span className={styles.noticeIcon} aria-hidden="true"><StatusIcon correct={isCorrect} /></span>
            <div>
              <strong>{isCorrect ? "Boa escrita!" : "Vamos tentar de novo?"}</strong>
              <p>{isCorrect
                ? "Sua resposta corresponde ao exercício. Continue praticando!"
                : "Sua resposta não corresponde às traduções previstas. Releia o desafio e tente novamente."}</p>
            </div>
          </div>
        )}

        <div className={styles.actions} style={{ display: "flex", gap: "12px" }}>
          {!submitted && (
            <button
              className={styles.submitButton}
              onClick={handleSubmit}
              disabled={text.trim().length === 0}
            >
              <span className={styles.mobileLabel}>ENVIAR</span>
              <span className={styles.desktopLabel}>Conferir resposta <span aria-hidden="true">→</span></span>
            </button>
          )}

          {submitted && (
            <>
              <button
                className={`${styles.submitButton} ${styles.retryButton}`}
                type="button"
                onClick={handleRetry}
              >
                Refazer exercício
              </button>

              <button
                className={styles.nextExercise}
                type="button"
                onClick={handleNextExercise}
              >
                Próximo exercício
              </button>
            </>
          )}
        </div>

        {submitted && (
          <p className={styles.feedback}>
            {isCorrect ? "✅ Resposta correta!" : "❌ Resposta incorreta."}
          </p>
        )}
      </section>
    </div>
  );
}

function WritingIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      <path d="m15 5 4 4M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15l-1 5ZM13 21h8" />
    </svg>
  );
}

function StatusIcon({ correct }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      <circle cx="12" cy="12" r="9" />
      {correct ? <path d="m8 12 3 3 5-6" /> : <path d="m9 9 6 6m0-6-6 6" />}
    </svg>
  );
}
