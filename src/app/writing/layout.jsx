"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./writingLayout.module.css";

export default function WritingLayout({ children }) {
  const pathname = usePathname();
  const isCorrection = pathname?.startsWith("/writing/correction");
  const isExercises = pathname === "/writing" || pathname?.startsWith("/writing/exercises");

  return (
    <div className={styles.wrapper}>
      <header className={styles.siteHeader}>
        <div className={styles.headerInner}>
          <Link href="/home" className={styles.logoLink} aria-label="ChatEP — início">
            <img src="/images/chatep-logo-light.png" alt="ChatEP" className={styles.logo} />
          </Link>
          <Link href="/home" className={styles.backButton}>
            <span aria-hidden="true">←</span> Voltar ao início
          </Link>
        </div>
      </header>

      <div className={styles.desktopIntro}>
        <section className={styles.hero} aria-labelledby="writing-title">
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>Writing · Expressão escrita</span>
            <h1 id="writing-title">Suas ideias, em inglês.</h1>
            <p>Transforme frases em prática e escreva com mais confiança.</p>
          </div>
          <div className={styles.heroArtwork} aria-hidden="true">
            <WritingArtwork />
          </div>
        </section>

        <nav className={styles.sectionNav} aria-label="Atividades de Writing">
          <Link
            href="/writing/exercises"
            className={`${styles.sectionLink} ${isExercises ? styles.activeLink : ""}`}
            aria-current={isExercises ? "page" : undefined}
          >
            <span className={styles.navIcon} aria-hidden="true"><WritingIcon /></span>
            <span className={styles.navCopy}>
              <strong>Exercícios</strong>
              <span>Pratique com desafios de escrita</span>
            </span>
            <span className={styles.navArrow} aria-hidden="true">→</span>
          </Link>
          <Link
            href="/writing/correction"
            className={`${styles.sectionLink} ${isCorrection ? styles.activeLink : ""}`}
            aria-current={isCorrection ? "page" : undefined}
          >
            <span className={styles.navIcon} aria-hidden="true"><CorrectionIcon /></span>
            <span className={styles.navCopy}>
              <strong>Correção de texto</strong>
              <span>Revise um texto em inglês</span>
            </span>
            <span className={styles.navArrow} aria-hidden="true">→</span>
          </Link>
        </nav>
      </div>

      <aside className={styles.sidebar}>
        <h2>Writing</h2>

        <nav>
          <Link href="/writing/exercises">Exercises</Link>
          <Link href="/writing/correction">Text Correction</Link>
          <Link href="/home">Voltar para a home</Link>
        </nav>
      </aside>

      <main className={styles.content}>
        {children}
      </main>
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

function CorrectionIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6ZM14 3v6h6M8 12h4M8 17l2 2 5-5" />
    </svg>
  );
}

function WritingArtwork() {
  return (
    <svg viewBox="0 0 260 160" fill="none" focusable="false">
      <circle cx="138" cy="80" r="70" stroke="#7773AE" strokeOpacity=".35" strokeDasharray="4 8" />
      <g transform="rotate(-8 132 80)">
        <rect x="82" y="18" width="110" height="132" rx="13" fill="#121044" />
        <rect x="73" y="11" width="110" height="132" rx="13" fill="#F7F7FC" />
        <path d="M98 74h60M98 90h51M98 106h34" stroke="#C3C4DD" strokeWidth="5" strokeLinecap="round" />
        <path d="m98 54 9-22 9 22M101 47h12M129 39c-7-1-9 3-9 8 0 5 3 7 6 7 3 0 6-2 6-5V39v15" stroke="#1E1B65" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(35 180 94)">
        <rect x="172" y="45" width="17" height="80" rx="3" fill="#C8102E" />
        <path d="M172 117h17l-8.5 19-8.5-19Z" fill="#EBBDA6" />
        <path d="m177 128 3.5 8 3.5-8h-7Z" fill="#1E1B65" />
        <rect x="172" y="45" width="17" height="12" rx="3" fill="#F5657E" />
        <path d="M177 63v48" stroke="#F5657E" strokeWidth="3" strokeLinecap="round" />
      </g>
      <path d="M46 52h12M52 46v12" stroke="#E52C49" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="213" cy="34" r="4" fill="#E52C49" />
      <path d="M46 116c-4 5-4 10 1 14" stroke="#ADAAD6" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
