"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./speakingLayout.module.css";

export default function SpeakingLayout({ children }) {
  const pathname = usePathname();
  const isTutor = pathname?.startsWith("/speaking/tutor");
  const isExercises = pathname === "/speaking" || pathname?.startsWith("/speaking/exercises");
  return (
    <div className={styles.wrapper}>
      <header className={styles.siteHeader}>
        <div className={styles.headerInner}>
          <img
            src="/images/chatep-logo-light.png"
            alt="ChatEP"
            className={styles.logo}
          />
          <Link href="/home" className={styles.backButton}>
            <span aria-hidden="true">←</span> Voltar ao início
          </Link>
        </div>
      </header>

      <div className={styles.intro}>
        <section className={styles.hero} aria-labelledby="speaking-title">
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>Speaking · Conversação</span>
            <h1 className={styles.title} id="speaking-title">Seu inglês também tem voz.</h1>
            <p className={styles.introDescription}>Pratique em voz alta ou converse com o tutor, no seu ritmo.</p>
          </div>
          <div className={styles.heroArtwork} aria-hidden="true"><SpeakingArtwork /></div>
        </section>
        <nav className={styles.sectionNav} aria-label="Atividades de Speaking">
          <Link
            href="/speaking/exercises"
            className={`${styles.sectionLink} ${isExercises ? styles.activeLink : ""}`}
            aria-current={isExercises ? "page" : undefined}
          >
            <span className={styles.navIcon} aria-hidden="true"><SectionIcon /></span>
            <span className={styles.navCopy}><strong>Exercícios</strong><span>Leia, grave e compare sua fala</span></span>
            <span className={styles.navArrow} aria-hidden="true">→</span>
          </Link>
          <Link
            href="/speaking/tutor"
            className={`${styles.sectionLink} ${isTutor ? styles.activeLink : ""}`}
            aria-current={isTutor ? "page" : undefined}
          >
            <span className={styles.navIcon} aria-hidden="true"><SectionIcon conversation /></span>
            <span className={styles.navCopy}><strong>Conversar com tutor</strong><span>Pratique uma conversa em inglês</span></span>
            <span className={styles.navArrow} aria-hidden="true">→</span>
          </Link>
        </nav>
      </div>

      <aside className={styles.sidebar}>
        <h2>Speaking</h2>

        <nav>
          <Link href="/speaking/exercises">Exercises</Link>
          <Link href="/speaking/tutor">Talk with Tutor</Link>
          <Link href="/home">Voltar para a home</Link>
        </nav>
      </aside>

      <main className={styles.content}>
        {children}
      </main>
    </div>
  );
}

function SectionIcon({ conversation }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false">{conversation ? <><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5Z" /><path d="M8 10h8M8 14h5" /></> : <><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" /></>}</svg>;
}

function SpeakingArtwork() {
  return (
    <svg viewBox="0 0 260 160" fill="none" focusable="false">
      <circle cx="138" cy="80" r="70" stroke="#7773AE" strokeOpacity=".35" strokeDasharray="4 8" />
      <g transform="rotate(-8 126 80)">
        <rect x="74" y="24" width="118" height="121" rx="15" fill="#121044" />
        <rect x="65" y="16" width="118" height="121" rx="15" fill="#F7F7FC" />
        <rect x="112" y="37" width="26" height="46" rx="13" fill="#C8102E" />
        <path d="M119 47v12M131 47v12" stroke="#F68A9D" strokeWidth="3" strokeLinecap="round" />
        <path d="M102 70v7a23 23 0 0 0 46 0v-7M125 100v16M112 117h26" stroke="#1E1B65" strokeWidth="6" strokeLinecap="round" />
      </g>
      <g transform="rotate(9 195 85)">
        <path d="M180 62h30a10 10 0 0 1 10 10v14a10 10 0 0 1-10 10h-16l-12 9V95a10 10 0 0 1-12-9V72a10 10 0 0 1 10-10Z" fill="#121044" />
        <path d="M176 58h30a10 10 0 0 1 10 10v14a10 10 0 0 1-10 10h-16l-12 9V91a10 10 0 0 1-12-9V68a10 10 0 0 1 10-10Z" fill="#F7F7FC" />
        <path d="M178 75h25M178 81h16" stroke="#1E1B65" strokeWidth="3" strokeLinecap="round" />
      </g>
      <path d="M44 52h12M50 46v12" stroke="#E52C49" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="213" cy="34" r="4" fill="#E52C49" />
      <path d="M45 116c-4 5-4 10 1 14" stroke="#ADAAD6" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
