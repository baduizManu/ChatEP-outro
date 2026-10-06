"use client";

import Link from "next/link";
import styles from "./practice.module.css";

const skills = [
  { name: "Listening", label: "Compreensão auditiva", description: "Treine seu ouvido e entenda o inglês em situações do dia a dia.", type: "listening", href: "/listening", action: "Praticar listening" },
  { name: "Speaking", label: "Conversação", description: "Pratique sua pronúncia e ganhe confiança para conversar em inglês.", type: "speaking", href: "/speaking", action: "Praticar speaking" },
  { name: "Reading", label: "Leitura e interpretação", description: "Explore textos adaptados ao seu nível e amplie seu vocabulário.", type: "reading", href: "/reading", action: "Praticar reading" },
  { name: "Writing", label: "Escrita", description: "Organize suas ideias e desenvolva sua escrita com exercícios e sugestões.", type: "writing", href: "/writing", action: "Praticar writing" },
];

function SkillIcon({ type }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {type === "listening" && <><path d="M4 14v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="12" width="4" height="8" rx="2" /><rect x="17" y="12" width="4" height="8" rx="2" /></>}
      {type === "speaking" && <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M8 22h8" /></>}
      {type === "reading" && <><path d="M12 6C9 4 5 4 2 5v15c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v15M6 9h2M6 13h2M16 9h2M16 13h2" /></>}
      {type === "writing" && <><path d="m15 5 4 4M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15l-1 5ZM13 21h8" /></>}
    </svg>
  );
}

export default function PracticePage() {
  return (
    <div className={styles.practiceContainer}>
      <header className={styles.siteHeader}>
        <div className={styles.headerInner}>
          <Link href="/home" className={styles.heroLogo} aria-label="ChatEP — início">
            <img src="/images/chatep-logo-light.png" alt="ChatEP" />
          </Link>
          <Link href="/home" className={styles.backHome}>Voltar ao início</Link>
        </div>
      </header>

      <main className={styles.content}>
        <section className={styles.intro} aria-labelledby="practice-title">
          <div className={styles.introText}>
            <span className={styles.eyebrow}>SEU ESPAÇO DE PRÁTICA</span>
            <h1 id="practice-title">Um passo a mais no <span>seu inglês.</span></h1>
            <p>Escolha uma habilidade e pratique no seu ritmo.</p>
          </div>
          <div className={styles.introVisual} aria-hidden="true">
            <img
              src="/images/practice_hero.png"
              alt=""
              width={1536}
              height={1024}
              className={styles.heroImage}
              decoding="async"
            />
          </div>
        </section>

        <section aria-labelledby="skills-title">
          <div className={styles.skillsHeader}>
            <h2 id="skills-title">O que vamos praticar hoje?</h2>
            <span>4 habilidades, novas possibilidades</span>
          </div>
          <div className={styles.skillsGrid}>
            {skills.map((skill, index) => (
              <Link
                key={skill.type}
                href={skill.href}
                className={`${styles.skillCard} ${styles[skill.type]}`}
                aria-labelledby={`${skill.type}-title`}
                aria-describedby={`${skill.type}-description`}
              >
                <div className={styles.cardTop}>
                  <div className={styles.iconBox}><SkillIcon type={skill.type} /></div>
                  <span className={styles.cardNumber} aria-hidden="true">0{index + 1}</span>
                </div>
                <div className={styles.cardContent}>
                  <span className={styles.skillLabel}>{skill.label}</span>
                  <h3 id={`${skill.type}-title`}>{skill.name}</h3>
                  <p id={`${skill.type}-description`}>{skill.description}</p>
                </div>
                <span className={styles.practiceButton}>{skill.action}</span>
              </Link>
            ))}
          </div>
          <article className={styles.grammarCard} aria-labelledby="grammar-title">
            <div className={styles.grammarIcon} aria-hidden="true">Aa</div>
            <div className={styles.grammarText}>
              <span className={styles.skillLabel}>Gramática</span>
              <h3 id="grammar-title">English Grammar</h3>
              <p>Estruturas e regras para construir frases com mais segurança.</p>
            </div>
            <span className={styles.comingSoon}>Em breve</span>
          </article>
        </section>
      </main>
    </div>
  );
}
