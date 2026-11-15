"use client";
import { useState } from "react";
import styles from "../correction/correction.module.css";
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function WritingCorrection() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!text.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch(
        `${API_URL}/checker/correct-text`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text }),
        },
      );

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error(error);
    }

    setLoading(false);
  }

  return (
    <div className={styles.container}>
      <section className={styles.editorPanel} aria-label="Texto para correção">
        <div className={styles.editorEyebrow}>01 · Seu ponto de partida</div>
        <h1 className={styles.title}>
          <span className={styles.mobileLabel}>Text Correction</span>
          <span className={styles.desktopLabel}>Comece com seu texto.</span>
        </h1>
        <p className={styles.editorDescription}>Escreva em inglês e envie para receber uma versão revisada.</p>

        <textarea
          className={styles.textarea}
          aria-label="Texto em inglês para correção"
          placeholder="Write your text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <div className={styles.editorFooter}>
          <span>Uma frase ou um parágrafo: você escolhe.</span>
          <span>{text.length} {text.length === 1 ? "caractere" : "caracteres"}</span>
        </div>

        <button
          className={styles.button}
          onClick={handleSubmit}
          disabled={loading}
        >
          <span className={styles.mobileLabel}>{loading ? "Correcting..." : "Correct Text"}</span>
          <span className={styles.desktopLabel}>
            {loading ? "Revisando seu texto..." : "Revisar texto"}
            {!loading && <span aria-hidden="true">→</span>}
          </span>
        </button>
      </section>

      <section className={styles.resultPanel} aria-label="Resultado da correção" aria-live="polite" aria-busy={loading}>
        <div className={styles.resultHeader}>
          <span className={styles.editorEyebrow}>02 · Observe as mudanças</span>
          <h2>Compare sua escrita.</h2>
          <p>Leia as duas versões e veja como sua frase foi revisada.</p>
        </div>

        {!result && (
          <div className={styles.emptyState}>
            <span className={`${styles.emptyIcon} ${loading ? styles.loadingIcon : ""}`} aria-hidden="true"><ReviewIcon /></span>
            <strong>{loading ? "Preparando a revisão" : "Seu próximo passo aparece aqui"}</strong>
            <p>{loading ? "Aguarde enquanto seu texto é processado." : "Envie seu texto para comparar a versão original com a revisada."}</p>
            <div className={styles.previewLines} aria-hidden="true"><span /><span /><span /></div>
          </div>
        )}

        {result && (
          <div className={styles.resultContainer}>
            <div className={styles.resultBlock}>
              <div className={styles.resultTitle}>
                <span className={styles.mobileLabel}>Original</span>
                <span className={styles.desktopLabel}>Texto original</span>
              </div>
              <div className={styles.resultText}>{result.originalText}</div>
            </div>

            <div className={`${styles.resultBlock} ${styles.correctedBlock}`}>
              <div className={styles.resultTitle}>
                <span className={styles.mobileLabel}>Corrected</span>
                <span className={styles.desktopLabel}>Versão revisada</span>
              </div>
              <div className={styles.resultText}>{result.correctedText}</div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function ReviewIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      <path d="M19 4H9a3 3 0 0 0-3 3v22h19V10l-6-6ZM19 4v6h6M11 14h9M11 18h6M12 24l2 2 5-5" />
    </svg>
  );
}
