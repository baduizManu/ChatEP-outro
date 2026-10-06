"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import styles from "./listening.module.css";
const API_URL = process.env.NEXT_PUBLIC_API_URL;
/* =========================
   FUNÇÕES AUXILIARES
========================= */

const normalize = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[?.!,]/g, "");

const buildDiff = (user, correct) => {
  const userWords = normalize(user).split(/\s+/).filter(Boolean);
  const correctWords = normalize(correct).split(/\s+/).filter(Boolean);
   
  let correctCount = 0;
  let userPointer = 0;

  const diffResult = correctWords.map((word) => {
    const lookAheadWindow = userWords.slice(userPointer, userPointer + 3);
    const foundIndexInWindow = lookAheadWindow.indexOf(word);

    if (foundIndexInWindow !== -1) {
      userPointer += foundIndexInWindow + 1;
      correctCount++;
      return { word, status: "correct" };
    }
    if (userPointer >= userWords.length) {
      return { word, status: "missing" }; // Fica Amarelo (Palavra faltante)
    }
    userPointer++;
    return { word, status: "wrong" }; // Fica Vermelho (Palavra incorreta)
  });

  const score = Math.round((correctCount / correctWords.length) * 100);

  return { diffResult, score };
};

/* =========================
   COMPONENTE
========================= */

export default function ListeningPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [exercises, setExercises] = useState([]);
  const [diff, setDiff] = useState([]);
  const [score, setScore] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    async function loadListeningExercises() {
      const res = await fetch("/exercises?type=listening");
      const data = await res.json();
      setExercises(data);
    }

    loadListeningExercises();
  }, []);

  if (exercises.length === 0) {
    return <p>Carregando...</p>;
  }

  const exercise = exercises[currentIndex];
  const { _id, audioUrl, transcript, level } = exercise;

  const extractTimes = (url) => {
    if (!url) return { start: null, end: null };

    const startMatch = url.match(/start=(\d+)/);
    const endMatch = url.match(/end=(\d+)/);

    return {
      start: startMatch ? startMatch[1] : null,
      end: endMatch ? endMatch[1] : null,
    };
  };

  const { start, end } = extractTimes(audioUrl);

  const videoUrl = audioUrl.replace("watch?v=", "embed/");

  /* =========================
     SUBMIT
  ========================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { diffResult, score } = buildDiff(answer, transcript);

    setDiff(diffResult);
    setScore(score);
    setSubmitted(true);

    if (!session?.backendToken) return;

    await fetch(`${API_URL}/user-exercises`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.backendToken}`,
      },
      body: JSON.stringify({
        exerciseId: _id,
        type: "listening",
        level,
        userAnswer: answer,
        isCorrect: score === 100,
        score,
      }),
    });
  };

  const handleRetry = () => {
    setAnswer("");
    setSubmitted(false);
    setDiff([]);
    setScore(0);
  };

  const handleNextExercise = () => {
    setSubmitted(false);
    setAnswer("");
    setDiff([]);
    setScore(0);

    setCurrentIndex((prev) => (prev + 1 < exercises.length ? prev + 1 : 0));
  };

  /* =========================
     RENDER
  ========================= */

  return (
    <div className={styles.listeningContainer}>
      <header className={styles.siteHeader}>
        <div className={styles.headerInner}>
          <img
            src="/images/chatep-logo-light.png"
            alt="ChatEP"
            className={styles.logo}
          />
          <button
            type="button"
            className={styles.backButton}
            onClick={() => router.push("/home")}
          >
            Voltar ao início
          </button>
        </div>
      </header>

      <div className={styles.intro}>
        <span className={styles.eyebrow}>COMPREENSÃO AUDITIVA</span>
        <h1 className={styles.title}>Exercício de Listening</h1>
        <p className={styles.introDescription}>
          Ouça o trecho do vídeo e escreva o que você ouviu.
        </p>
      </div>

      <section className={styles.exerciseLayout} aria-label="Exercício de Listening">
        <div className={styles.playerColumn}>
          {/* VÍDEO */}
          <div className={styles.videoWrapper}>
            <iframe
              src={videoUrl}
              title="Listening Exercise"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          {start && end && (
            <div className={styles.timeHint}>
              🎯 O exercício está entre <strong>{start}s</strong> e{" "}
              <strong>{end}s</strong> do vídeo
            </div>
          )}
        </div>
        <div className={styles.responseColumn}>
          {/* FORM */}
          {!submitted && (
            <form onSubmit={handleSubmit} className={styles.form}>
              <label htmlFor="listening-answer" className={styles.answerLabel}>
                Sua resposta
              </label>
              <input
                id="listening-answer"
                type="text"
                className={styles.input}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Digite o que você ouviu..."
                disabled={submitted}
              />

              <div className={styles.buttons}>
                <button
                  type="submit"
                  className={styles.sendButton}
                  disabled={answer.trim() === "" || submitted}
                >
                  {submitted ? "ENVIADO" : "ENVIAR"}
                </button>
              </div>
            </form>
          )}

          {/* FEEDBACK */}
          {submitted && (
            <div className={styles.feedbackBox}>
              <div className={styles.feedbackHeader}>
                <h2 className={styles.feedbackTitle}>Seu resultado</h2>
                <div className={styles.scoreBadge}>
                  <strong>{score}%</strong>
                  <span>de acerto</span>
                </div>
              </div>

              {/* RESPOSTA DO USUÁRIO */}
              <div className={styles.card}>
                <p className={styles.label}>Você escreveu:</p>
                <p className={styles.userAnswer}>{answer}</p>
              </div>

              {/* RESPOSTA CORRETA + DIFF */}
              <div className={styles.card}>
                <p className={styles.label}>Resposta correta:</p>

                <p className={styles.diff}>
                  {diff.map((item, index) => (
                    <span
                      key={index}
                      className={
                        item.status === "correct"
                          ? styles.correct
                          : item.status === "missing"
                            ? styles.missing
                            : styles.wrong
                      }
                    >
                      {item.word}{" "}
                    </span>
                  ))}
                </p>
                <div className={styles.diffLegend} aria-label="Legenda da correção">
                  <span className={styles.correct}>Correta</span>
                  <span className={styles.wrong}>Incorreta</span>
                  <span className={styles.missing}>Faltante</span>
                </div>
              </div>

              {/* AÇÕES */}
              <div className={styles.actions}>
                <button onClick={handleRetry} className={styles.secondaryButton}>
                  Tentar novamente
                </button>
                <button
                  onClick={handleNextExercise}
                  className={styles.primaryButton}
                >
                  Próximo exercício
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
