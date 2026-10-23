"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import styles from "./listening.module.css";
const API_URL = process.env.NEXT_PUBLIC_API_URL;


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
      return { word, status: "missing" }; 
    }
    userPointer++;
    return { word, status: "wrong" }; 
  });

  const score = Math.round((correctCount / correctWords.length) * 100);

  return { diffResult, score };
};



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

  

  const wordsWritten = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const matchedWords = diff.filter((item) => item.status === "correct").length;
  const wordsToReview = diff.filter((item) => item.status === "wrong").length;
  const missingWords = diff.filter((item) => item.status === "missing").length;
  const position = ((currentIndex + 1) / exercises.length) * 100;

  return (
    <div className={styles.listeningContainer}>
      <header className={styles.siteHeader}>
        <div className={styles.headerInner}>
          <img src="/images/chatep-logo-light.png" alt="ChatEP" className={styles.logo} />
          <nav className={styles.headerContext} aria-label="Localização na plataforma">
            <span>Prática de inglês</span>
            <span aria-hidden="true">/</span>
            <strong aria-current="page">Listening</strong>
          </nav>
          <button type="button" className={styles.backButton} onClick={() => router.push("/home")}>
            <span className={styles.desktopInline} aria-hidden="true">← </span>Voltar ao início
          </button>
        </div>
      </header>

      <main className={styles.pageContent}>
        <div className={styles.intro}>
          <div className={styles.introCopy}>
            <span className={styles.eyebrow}>
              <span className={styles.mobileInline}>COMPREENSÃO AUDITIVA</span>
              <span className={styles.desktopInline}>Listening · Compreensão auditiva</span>
            </span>
            <h1 className={styles.title}>
              <span className={styles.mobileInline}>Exercício de Listening</span>
              <span className={styles.desktopInline}>Cada escuta, uma descoberta.</span>
            </h1>
            <p className={styles.introDescription}>Ouça o trecho do vídeo e escreva o que você ouviu.</p>
          </div>
          <div className={styles.heroArtwork} aria-hidden="true"><ListeningArtwork /></div>
        </div>

        <div className={styles.practiceOverview}>
          <ol className={styles.learningSteps} aria-label="Como praticar">
            <li><span className={styles.stepNumber}>01</span><div><strong>Ouça com atenção</strong><span>Perceba os sons e o contexto.</span></div></li>
            <li><span className={styles.stepNumber}>02</span><div><strong>Registre o que ouviu</strong><span>Escreva sua própria transcrição.</span></div></li>
            <li><span className={styles.stepNumber}>03</span><div><strong>Compare e aprenda</strong><span>Reveja as palavras e tente outra vez.</span></div></li>
          </ol>
          <aside className={styles.sessionCard} aria-label="Posição na sequência de exercícios">
            <div className={styles.sessionTop}>
              <span>Exercício atual</span>
              {level && <span className={styles.levelBadge}>Nível {level}</span>}
            </div>
            <p className={styles.exerciseNumber}>
              {String(currentIndex + 1).padStart(2, "0")}
              <span> / {String(exercises.length).padStart(2, "0")}</span>
            </p>
            <div className={styles.positionTrack} role="progressbar" aria-label="Sequência de exercícios" aria-valuemin={1} aria-valuemax={exercises.length} aria-valuenow={currentIndex + 1} aria-valuetext={`Exercício ${currentIndex + 1} de ${exercises.length}`}>
              <span style={{ width: `${position}%` }} />
            </div>
          </aside>
        </div>

        <section className={styles.exerciseLayout} aria-label="Exercício de Listening">
          <div className={styles.playerColumn}>
            <div className={styles.playerCard}>
              <div className={styles.playerHeader}>
                <span className={styles.headphonesBadge} aria-hidden="true"><ListeningIcon /></span>
                <div><span className={styles.sectionLabel}>O ponto de partida</span><h2>Entre no ritmo do inglês.</h2></div>
                <span className={styles.videoBadge}>Vídeo</span>
              </div>
              <div className={styles.videoWrapper}>
                <iframe src={videoUrl} title="Listening Exercise" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              </div>
              <div className={styles.playerFooter}>
                <span className={styles.segmentIcon} aria-hidden="true"><ClockIcon /></span>
                <p>{start && end
                  ? <><strong>Trecho do exercício</strong><span>{formatListeningTime(start)} — {formatListeningTime(end)}</span></>
                  : <><strong>Seu momento de escuta</strong><span>Use os controles do vídeo para ouvir e pausar.</span></>}</p>
              </div>
              {start && end && (
                <div className={styles.timeHint}>🎯 O exercício está entre <strong>{start}s</strong> e <strong>{end}s</strong> do vídeo</div>
              )}
            </div>

            <details className={styles.listeningGuide}>
              <summary><span className={styles.guideIcon} aria-hidden="true"><SparkIcon /></span><span><strong>Uma estratégia para ouvir melhor</strong><span>Experimente mais de uma escuta.</span></span><span className={styles.guideChevron} aria-hidden="true">⌄</span></summary>
              <ol>
                <li><strong>Primeiro, entenda o contexto.</strong> Ouça o trecho inteiro e tente perceber a ideia principal.</li>
                <li><strong>Depois, procure as palavras.</strong> Repita o trecho, pause se precisar e complete sua transcrição.</li>
                <li><strong>Por fim, compare.</strong> Confira o resultado e ouça novamente os pontos que merecem atenção.</li>
              </ol>
            </details>
          </div>

          <div className={styles.responseColumn}>
            {!submitted && (
              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.responseHeader}><span className={styles.sectionLabel}>Agora é com você</span><h2>O que chegou aos seus ouvidos?</h2><p>Transcreva em inglês. Não precisa acertar tudo de primeira.</p></div>
                <label htmlFor="listening-answer" className={`${styles.answerLabel} ${styles.mobileAnswer}`}>Sua resposta</label>
                <input id="listening-answer" type="text" className={`${styles.input} ${styles.mobileAnswer}`} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Digite o que você ouviu..." disabled={submitted} />
                <label htmlFor="listening-transcription" className={styles.desktopAnswerLabel}>Sua transcrição</label>
                <textarea id="listening-transcription" className={styles.transcriptionInput} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Escreva aqui o que você ouviu…" aria-describedby="listening-help" lang="en" spellCheck={false} disabled={submitted} />
                <div className={styles.draftFooter}><span>{wordsWritten} {wordsWritten === 1 ? "palavra" : "palavras"}</span><button type="button" onClick={() => setAnswer("")} disabled={!answer}>Limpar texto</button></div>
                <p className={styles.responseHelp} id="listening-help"><span aria-hidden="true"><ListeningIcon /></span>Se alguma palavra escapar, volte ao trecho e ouça mais uma vez.</p>
                <div className={styles.buttons}>
                  <button type="submit" className={styles.sendButton} disabled={answer.trim() === "" || submitted}>
                    <span className={styles.mobileInline}>{submitted ? "ENVIADO" : "ENVIAR"}</span>
                    <span className={styles.desktopInline}>Conferir transcrição <span aria-hidden="true">→</span></span>
                  </button>
                </div>
                <p className={styles.formNote}>Sua comparação aparece aqui depois do envio.</p>
              </form>
            )}

            {submitted && (
              <div className={styles.feedbackBox}>
                <div className={`${styles.feedbackHeader} ${styles.mobileFeedback}`}>
                  <h2 className={styles.feedbackTitle}>Seu resultado</h2>
                  <div className={styles.scoreBadge}><strong>{score}%</strong><span>de acerto</span></div>
                </div>
                <div className={styles.resultOverview} role="status">
                  <div className={styles.resultHeading}><span className={styles.sectionLabel}>Uma escuta de cada vez</span><h2>{score === 100 ? "Você captou o trecho!" : score >= 70 ? "Está quase lá." : "Vamos ouvir mais uma vez?"}</h2><p>Compare as palavras antes de seguir.</p></div>
                  <div className={styles.scoreRing} style={{ "--score": `${Number.isFinite(score) ? Math.max(0, Math.min(100, score)) : 0}%` }}><div><strong>{Number.isFinite(score) ? `${score}%` : "—"}</strong><span>correspondência</span></div></div>
                </div>
                <dl className={styles.resultStats}>
                  <div className={styles.correctStat}><dt>Corretas</dt><dd>{matchedWords}</dd></div>
                  <div className={styles.wrongStat}><dt>A rever</dt><dd>{wordsToReview}</dd></div>
                  <div className={styles.missingStat}><dt>Faltantes</dt><dd>{missingWords}</dd></div>
                </dl>
                <div className={styles.card}><p className={styles.label}>Você escreveu:</p><p className={styles.userAnswer}>{answer}</p></div>
                <div className={styles.card}>
                  <p className={styles.label}>Resposta correta:</p>
                  <p className={styles.diff}>{diff.map((item, index) => <span key={index} className={item.status === "correct" ? styles.correct : item.status === "missing" ? styles.missing : styles.wrong}>{item.word}{" "}</span>)}</p>
                  <div className={styles.diffLegend} aria-label="Legenda da correção"><span className={styles.correct}>Correta</span><span className={styles.wrong}>Incorreta</span><span className={styles.missing}>Faltante</span></div>
                </div>
                <details className={styles.transcriptDetails}><summary>Ler a transcrição completa <span aria-hidden="true">⌄</span></summary><p lang="en">{transcript}</p></details>
                <p className={styles.resultExplanation}>A porcentagem compara as palavras da sua resposta com a transcrição do exercício.</p>
                <div className={styles.actions}>
                  <button type="button" onClick={handleRetry} className={styles.secondaryButton}>Tentar novamente</button>
                  <button type="button" onClick={handleNextExercise} className={styles.primaryButton}>Próximo exercício</button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function formatListeningTime(value) {
  const seconds = Math.max(0, Number(value) || 0);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function ListeningIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false"><path d="M4 14v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="12" width="4" height="8" rx="2" /><rect x="17" y="12" width="4" height="8" rx="2" /></svg>;
}

function ClockIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
}

function SparkIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false"><path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" /></svg>;
}

function ListeningArtwork() {
  return (
    <svg viewBox="0 0 260 160" fill="none" focusable="false">
      <circle cx="138" cy="80" r="70" stroke="#7773AE" strokeOpacity=".35" strokeDasharray="4 8" />
      <g transform="rotate(-8 126 80)">
        <rect x="74" y="24" width="118" height="121" rx="15" fill="#121044" />
        <rect x="65" y="16" width="118" height="121" rx="15" fill="#F7F7FC" />
        <path d="M94 75V64a29 29 0 0 1 58 0v11" stroke="#1E1B65" strokeWidth="7" strokeLinecap="round" />
        <rect x="86" y="67" width="17" height="32" rx="7" fill="#1E1B65" />
        <rect x="143" y="67" width="17" height="32" rx="7" fill="#1E1B65" />
        <path d="M92 76v14M154 76v14" stroke="#7773AE" strokeWidth="3" strokeLinecap="round" />
        <path d="M105 114v5M114 109v15M123 105v23M132 109v15M141 114v5" stroke="#C8102E" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g transform="rotate(10 195 87)">
        <rect x="176" y="65" width="43" height="40" rx="11" fill="#121044" />
        <rect x="172" y="61" width="43" height="40" rx="11" fill="#F7F7FC" />
        <path d="M181 78h4l5-5v16l-5-5h-4v-6Z" fill="#1E1B65" />
        <path d="M195 76a7 7 0 0 1 0 10M199 72a12 12 0 0 1 0 18" stroke="#C8102E" strokeWidth="2" strokeLinecap="round" />
      </g>
      <path d="M44 52h12M50 46v12" stroke="#E52C49" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="213" cy="34" r="4" fill="#E52C49" />
      <path d="M45 116c-4 5-4 10 1 14" stroke="#ADAAD6" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
