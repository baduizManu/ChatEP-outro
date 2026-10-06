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
            Voltar ao início
          </Link>
        </div>
      </header>

      <div className={styles.intro}>
        <span className={styles.eyebrow}>CONVERSAÇÃO</span>
        <h1 className={styles.title}>Prática de Speaking</h1>
        <p className={styles.introDescription}>
          Pratique sua fala e ganhe confiança para conversar em inglês.
        </p>
        <nav className={styles.sectionNav} aria-label="Atividades de Speaking">
          <Link
            href="/speaking/exercises"
            className={`${styles.sectionLink} ${isExercises ? styles.activeLink : ""}`}
            aria-current={isExercises ? "page" : undefined}
          >
            Exercícios
          </Link>
          <Link
            href="/speaking/tutor"
            className={`${styles.sectionLink} ${isTutor ? styles.activeLink : ""}`}
            aria-current={isTutor ? "page" : undefined}
          >
            Conversar com tutor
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
