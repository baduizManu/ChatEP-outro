"use client";

import Link from "next/link";
import useSpeakingPractice from "./useSpeakingPractice";
import styles from "./exercises/speaking.module.css";

export default function SpeakingPractice({ variant = "exercises" }) {
  const practice = useSpeakingPractice();

  if (practice.loadingExercises) {
    return <><p className={styles.mobileOnly}>Carregando...</p><div className={styles.desktopStatus} role="status"><span className={styles.statusIcon}><PracticeIcon type="mic" /></span><h2>Preparando sua próxima frase…</h2><p>Aguarde enquanto os exercícios são carregados.</p></div></>;
  }

  if (practice.loadError || practice.exercises.length === 0) {
    return <div className={styles.requestStatus} role={practice.loadError ? "alert" : "status"}><span className={styles.statusIcon}><PracticeIcon type="mic" /></span><h2>{practice.loadError ? "Vamos tentar carregar de novo?" : "Novas frases estão a caminho."}</h2><p>{practice.loadError || "Ainda não há exercícios de fala disponíveis nesta seção."}</p><button type="button" onClick={practice.reloadExercises}>Tentar novamente</button></div>;
  }

  return (
    <>
      <div className={styles.desktopPractice}><DesktopPractice practice={practice} /></div>
      <div className={styles.mobilePractice}>{variant === "root" ? <MobileRoot practice={practice} /> : <MobileExercises practice={practice} />}</div>
    </>
  );
}

function DesktopPractice({ practice }) {
  const { exercises, currentExerciseIndex, phase, recording, loadingResponse, audioUrl, transcription, similarity, elapsed, error, completed } = practice;
  const exercise = exercises[currentExerciseIndex];
  const busy = phase === "permission" || loadingResponse;
  const lastExercise = currentExerciseIndex === exercises.length - 1;
  const score = Math.max(0, Math.min(100, Number(similarity) || 0));
  const hasResult = similarity !== null;
  const phaseText = recording ? "Gravação em andamento" : loadingResponse ? "Transcrevendo seu áudio" : phase === "permission" ? "Aguardando o microfone" : hasResult ? "Gravação analisada" : "Pronto para gravar";

  if (completed) {
    return <section className={styles.completionCard}><span className={styles.completionIcon} aria-hidden="true"><PracticeIcon type="check" /></span><span className={styles.sectionEyebrow}>Sequência concluída</span><h2>Mais prática. Mais confiança.</h2><p>Você percorreu os {exercises.length} exercícios desta sequência. Continue ouvindo sua voz e praticando as frases no seu ritmo.</p><div className={styles.resultActions}><button type="button" className={styles.outlineAction} onClick={practice.restart}>Recomeçar sequência</button><Link href="/practice" className={styles.mainAction}>Voltar para a prática</Link></div></section>;
  }

  return (
    <>
      <div className={styles.sessionLine}>
        <span><span className={styles.sessionDot} aria-hidden="true" />Prática guiada de fala</span>
        <div><span>Exercício <strong>{String(currentExerciseIndex + 1).padStart(2, "0")}</strong> / {String(exercises.length).padStart(2, "0")}</span>{exercise.level && <span className={styles.levelTag}>Nível {exercise.level}</span>}</div>
      </div>

      <div className={styles.practiceGrid}>
        <section className={styles.promptPanel} aria-labelledby="speaking-prompt-title">
          <div className={styles.panelHeading}><span className={styles.promptIcon} aria-hidden="true"><PracticeIcon type="quote" /></span><div><span className={styles.sectionEyebrow}>01 · Encontre seu ritmo</span><h2 id="speaking-prompt-title">Uma frase. Sua voz.</h2></div></div>
          <p className={styles.referenceText} lang="en">{exercise.prompt}</p>
          <button type="button" className={styles.listenButton} onClick={practice.listenToPrompt} disabled={recording || busy}><PracticeIcon type="speaker" /><span>Ouvir a frase</span></button>
          <div className={styles.promptGuide}>
            <strong>Antes de gravar</strong>
            <ol><li>Leia a frase e perceba como as palavras se conectam.</li><li>Fale com naturalidade, sem precisar acelerar.</li><li>Ouça sua gravação e compare com a transcrição.</li></ol>
          </div>
        </section>

        <section className={styles.recorderPanel} aria-label="Gravação e resultado">
          {!hasResult ? (
            <>
              <span className={styles.sectionEyebrow}>02 · Coloque em prática</span>
              <h2 className={styles.recorderTitle}>Dê voz ao seu inglês.</h2>
              <p className={styles.recorderDescription}>Grave a frase ao lado e descubra o que foi transcrito.</p>
              <div className={`${styles.recorderStage} ${recording ? styles.stageRecording : ""} ${busy ? styles.stageBusy : ""}`}>
                <span className={styles.recordVisual} aria-hidden="true"><PracticeIcon type={loadingResponse ? "document" : "mic"} /></span>
                <span className={styles.recordTime}>{formatDuration(elapsed)}</span>
                <span className={styles.timeCaption}>tempo de gravação</span>
                <span className={`${styles.phaseBadge} ${recording ? styles.phaseLive : ""}`} role="status"><span aria-hidden="true" />{phaseText}</span>
              </div>
              {error && <div className={styles.recordError} role="alert">{error}</div>}
              <button type="button" className={`${styles.recordButton} ${recording ? styles.stopButton : ""}`} onClick={recording ? practice.stopRecording : practice.startRecording} disabled={busy}><PracticeIcon type={recording ? "stop" : "mic"} /><span>{recording ? "Finalizar gravação" : loadingResponse ? "Processando áudio…" : phase === "permission" ? "Aguardando permissão…" : audioUrl ? "Gravar novamente" : "Gravar minha voz"}</span></button>
              {error && audioUrl && <button type="button" className={styles.retryUpload} onClick={practice.retryTranscription} disabled={busy}>Tentar transcrever esta gravação novamente</button>}
              <p className={styles.recorderNote}>{recording ? "Finalize quando terminar de ler a frase." : "O microfone é ativado quando você inicia a gravação."}</p>
            </>
          ) : (
            <div className={styles.reviewContent}>
              <span className={styles.sectionEyebrow}>03 · Ouça e compare</span>
              <h2 className={styles.recorderTitle}>{score >= 75 ? "Sua fala ganhou forma." : "Cada tentativa faz parte."}</h2>
              <p className={styles.recorderDescription}>Compare a frase de referência com o que foi reconhecido.</p>
              <div className={styles.matchSummary}><span>Correspondência da transcrição</span><strong>{similarity}%</strong></div>
              <div className={styles.matchTrack} role="progressbar" aria-label="Correspondência da transcrição" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score}><span className={score >= 75 ? styles.matchHigh : score >= 50 ? styles.matchMedium : styles.matchLow} style={{ width: `${score}%` }} /></div>
              <div className={styles.transcriptBlock}><h3>O que foi transcrito</h3><p lang="en">{transcription}</p></div>
              <p className={styles.matchExplanation}>O percentual compara as palavras transcritas com a frase proposta. Ouça o áudio para observar sua fala.</p>
            </div>
          )}

          {hasResult && error && <div className={styles.recordError} role="alert">{error}</div>}

          {audioUrl && <div className={styles.takePlayer}><div><strong>Ouça sua gravação</strong><span>{formatDuration(elapsed)}</span></div><audio controls preload="metadata" src={audioUrl} aria-label="Sua gravação do exercício" /></div>}

          {hasResult && <div className={styles.resultActions}><button type="button" onClick={practice.retry} className={styles.outlineAction}>Gravar novamente</button><button type="button" onClick={practice.nextExercise} className={styles.mainAction}>{lastExercise ? "Concluir prática" : "Próximo exercício"}<span aria-hidden="true">→</span></button></div>}
        </section>
      </div>
    </>
  );
}

function formatDuration(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function PracticeIcon({ type }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {type === "mic" && <><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" /></>}
      {type === "stop" && <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none" />}
      {type === "speaker" && <><path d="M4 9h4l5-4v14l-5-4H4V9ZM17 8a6 6 0 0 1 0 8M20 5a10 10 0 0 1 0 14" /></>}
      {type === "quote" && <><path d="M10 5H4v7h6v7H5M20 5h-6v7h6v7h-5" /></>}
      {type === "document" && <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6ZM14 3v6h6M8 13h8M8 17h5" /></>}
      {type === "check" && <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>}
    </svg>
  );
}

function MobileRoot({ practice }) {
  const { recording, audioUrl, transcription, similarity, loadingResponse, exercises, currentExerciseIndex, startRecording, stopRecording } = practice;
  const prompt = exercises[currentExerciseIndex].prompt;
  const handleRetry = practice.retry;
  const advance = () => {
    if (currentExerciseIndex + 1 < exercises.length) practice.nextExercise();
    else alert("Você concluiu todos os exercícios desta seção!");
  };
  const handleNext = advance;
  const getProgressColorClass = (score) => Number(score) >= 75 ? styles.high : Number(score) >= 50 ? styles.medium : styles.low;
  return (
    <div className={styles.container}>
      <section className={styles.exerciseCard} aria-label="Gravação do exercício">
        <div className={styles.textBox}>
          <p className={styles.mobilePrompt}><strong>Prompt:</strong> {prompt}</p>
          <p className={styles.desktopPromptLabel}>Leia em voz alta</p>
          <p className={styles.desktopPrompt}>{prompt}</p>
        </div>
      
      {similarity === null && !recording && !loadingResponse && (
        <div className={styles.recordingControls}>
          <p className={styles.recordingHint}>
            Clique em gravar e leia a frase em voz alta.
          </p>
          <button
            type="button"
            className={styles.micButton}
            onClick={startRecording}
            aria-label="Gravar minha voz"
          >
            <span className={styles.micIcon} aria-hidden="true">🎙️</span>
            <svg
              className={styles.desktopMicIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" />
            </svg>
            <span className={styles.desktopButtonText}>Gravar minha voz</span>
          </button>
        </div>
      )}

      {recording && (
        <div className={styles.recordingControls}>
          <p className={styles.recordingHint}>
            Gravação em andamento. Finalize quando terminar de falar.
          </p>
          <button
            type="button"
            className={`${styles.micButton} ${styles.recording}`}
            onClick={stopRecording}
            aria-label="Finalizar gravação"
          >
            <span className={styles.micIcon} aria-hidden="true">🛑</span>
            <svg
              className={styles.desktopMicIcon}
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="6" y="6" width="12" height="12" rx="2" />
            </svg>
            <span className={styles.desktopButtonText}>Finalizar gravação</span>
          </button>
        </div>
      )}

      {loadingResponse && <p style={{ color: "#1e3a8a", fontWeight: "600" }}>Processando sua gravação...</p>}
      </section>

      {similarity !== null && (
        <div className={styles.resultBox} style={{ color: "#ffffff" }}>
          <h3 style={{ color: "#ffffff", margin: "0 0 0.5rem 0" }}>Resultado da Avaliação</h3>
          <p style={{ color: "#ffffff" }}><strong>Transcrição:</strong></p>
          <p className={styles.transcriptionText} style={{ color: "#ffffff" }}>{transcription}</p>

          <div className={styles.similarityWrapper} style={{ color: "#ffffff" }}>
            <p className={styles.similarityLabel} style={{ color: "#ffffff" }}>Similaridade: {similarity}%</p>
            <div className={styles.progressBar}>
              <div 
                className={`${styles.progressFill} ${getProgressColorClass(similarity)}`} 
                style={{ width: `${similarity}%` }}
              />
            </div>
          </div>
          
          <div style={{ marginTop: "1rem", display: "flex", gap: "10px" }}>
            <button onClick={handleRetry} style={{ padding: "0.6rem 1.2rem", backgroundColor: "#4b5563", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>
              Refazer
            </button>
            <button onClick={handleNext} style={{ padding: "0.6rem 1.2rem", backgroundColor: "#2563eb", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>
              Próximo Exercício
            </button>
          </div>
        </div>
      )}

      {audioUrl && (
        <div className={styles.audioPlayer}>
          <audio controls src={audioUrl}></audio>
        </div>
      )}
      {practice.error && <p className={styles.mobileError} role="alert">{practice.error}</p>}
    </div>
  );
}

function MobileExercises({ practice }) {
  const { recording, transcription, similarity, loadingResponse, exercises, currentExerciseIndex, startRecording, stopRecording } = practice;
  const prompt = exercises[currentExerciseIndex].prompt;
  const handleRetryExercise = practice.retry;
  const advance = () => {
    if (currentExerciseIndex + 1 < exercises.length) practice.nextExercise();
    else alert("Você concluiu todos os exercícios desta seção!");
  };
  const handleNextExercise = advance;
  const getProgressColorClass = (score) => Number(score) >= 75 ? styles.high : Number(score) >= 50 ? styles.medium : styles.low;
  return (
    <div className={styles.container}>
      <div className={styles.textBox}>
        <p><strong>Prompt:</strong> {prompt}</p>
      </div>

      {similarity === null && !recording && !loadingResponse && (
        <button className={styles.micButton} onClick={startRecording}>
          <span className={styles.micIcon}>🎙️</span>
        </button>
      )}

      {recording && (
        <button className={`${styles.micButton} ${styles.recording}`} onClick={stopRecording}>
          <span className={styles.micIcon}>🛑</span>
        </button>
      )}

      {loadingResponse && <p style={{ color: "#1e3a8a", fontWeight: "600" }}>Processando sua gravação...</p>}

      {similarity !== null && (
        <div className={styles.resultBox} style={{ color: "#ffffff" }}>
          <p style={{ color: "#ffffff" }}><strong>Your transcription:</strong></p>
          <p className={styles.transcriptionText} style={{ color: "#ffffff" }}>{transcription}</p>

          <div className={styles.similarityWrapper} style={{ color: "#ffffff" }}>
            <p className={styles.similarityLabel} style={{ color: "#ffffff" }}>Similarity: {similarity}%</p>
            <div className={styles.progressBar}>
              <div 
                className={`${styles.progressFill} ${getProgressColorClass(similarity)}`} 
                style={{ width: `${similarity}%` }}
              />
            </div>
          </div>

          <div style={{ marginTop: "1rem", display: "flex", gap: "10px" }}>
            <button onClick={handleRetryExercise} style={{ padding: "0.6rem 1.2rem", backgroundColor: "#4b5563", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>
              Refazer
            </button>
            <button onClick={handleNextExercise} style={{ padding: "0.6rem 1.2rem", backgroundColor: "#2563eb", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>
              Próximo Exercício
            </button>
          </div>
        </div>
      )}
      {practice.error && <p className={styles.mobileError} role="alert">{practice.error}</p>}
    </div>
  );
}
