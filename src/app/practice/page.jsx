"use client";

import Link from "next/link";
import styles from "./practice.module.css";

const skills = [
  {
    name: "Listening",
    label: "Ouça e compreenda",
    description: "Treine seu ouvido e entenda o inglês em situações do dia a dia.",
    type: "listening",
    href: "/listening",
    action: "Praticar listening",
  },
  {
    name: "Speaking",
    label: "Fale com confiança",
    description: "Pratique sua pronúncia e ganhe confiança para conversar em inglês.",
    type: "speaking",
    href: "/speaking",
    action: "Praticar speaking",
  },
  {
    name: "Reading",
    label: "Leia e descubra",
    description: "Explore textos adaptados ao seu nível e amplie seu vocabulário.",
    type: "reading",
    href: "/reading",
    action: "Praticar reading",
  },
  {
    name: "Writing",
    label: "Escreva suas ideias",
    description: "Desenvolva sua escrita com exercícios e sugestões de melhoria.",
    type: "writing",
    href: "/writing",
    action: "Praticar writing",
  },
  {
    name: "Grammar",
    label: "Construa sua base",
    description: "Pratique as regras do inglês e construa frases com mais segurança.",
    type: "grammar",
    href: "/grammar",
    action: "Praticar grammar",
  },
];

function SkillIcon({ type }) {
  return (
    <svg
      viewBox="0 0 112 96"
      fill="none"
      aria-hidden="true"
      focusable="false"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="56" cy="49" rx="40" ry="35" fill="var(--illustration-bg)" />
      <ellipse cx="57" cy="83" rx="29" ry="4" fill="#1E1B65" opacity="0.08" />
      {type === "listening" && (
        <>
          <path d="M27 55V43a29 29 0 0 1 58 0v12" stroke="#1E1B65" strokeWidth="7" />
          <path d="M27 43a29 29 0 0 1 58 0" stroke="#FFFFFF" strokeWidth="2" opacity="0.65" />
          <rect x="20" y="45" width="18" height="29" rx="8" fill="#C8102E" />
          <rect x="74" y="45" width="18" height="29" rx="8" fill="#C8102E" />
          <rect x="31" y="49" width="7" height="21" rx="3.5" fill="#1E1B65" />
          <rect x="74" y="49" width="7" height="21" rx="3.5" fill="#1E1B65" />
          <path d="M45 54v9m7-17v25m8-29v33m7-22v11" stroke="#1E1B65" strokeWidth="3" />
          <path d="m89 22 3-5m5 14 5-1" stroke="#C8102E" strokeWidth="2.5" />
          <circle cx="13" cy="38" r="3" fill="#C8102E" opacity="0.65" />
        </>
      )}
      {type === "speaking" && (
        <>
          <rect x="36" y="18" width="26" height="43" rx="13" fill="#FFFFFF" stroke="#1E1B65" strokeWidth="3" />
          <path d="M42 30h8m-8 8h8m-8 8h8" stroke="#C8102E" strokeWidth="3" />
          <path d="M28 49v3a21 21 0 0 0 42 0v-3M49 74v8m-12 0h24" stroke="#1E1B65" strokeWidth="3" />
          <path d="M72 21h19a9 9 0 0 1 9 9v8a9 9 0 0 1-9 9h-9l-10 7V42a9 9 0 0 1-9-9v-3a9 9 0 0 1 9-9Z" fill="#C8102E" />
          <circle cx="74" cy="34" r="2" fill="#FFFFFF" />
          <circle cx="82" cy="34" r="2" fill="#FFFFFF" />
          <circle cx="90" cy="34" r="2" fill="#FFFFFF" />
          <path d="m18 30 4 3m-6 9h5" stroke="#C8102E" strokeWidth="2.5" />
        </>
      )}
      {type === "reading" && (
        <>
          <path d="M18 31c14-5 27-4 38 3 11-7 24-8 38-3v46c-14-5-27-4-38 3-11-7-24-8-38-3V31Z" fill="#1E1B65" />
          <path d="M21 26c13-4 25-2 35 5 10-7 22-9 35-5v44c-13-4-25-2-35 5-10-7-22-9-35-5V26Z" fill="#FFFFFF" stroke="#1E1B65" strokeWidth="2.5" />
          <path d="M56 32v42" stroke="#1E1B65" strokeWidth="2.5" />
          <path d="m72 24 11-1v26l-5.5-4-5.5 4V24Z" fill="#C8102E" />
          <path d="m30 40 16 3m-16 8 16 3m-16 8 11 2m25-11 14-3m-14 13 14-3" stroke="#1E1B65" strokeWidth="2.5" opacity="0.65" />
          <path d="m13 16 4 4m5-8v5" stroke="#C8102E" strokeWidth="2.5" />
        </>
      )}
      {type === "writing" && (
        <>
          <rect x="24" y="17" width="50" height="65" rx="6" fill="#FFFFFF" stroke="#1E1B65" strokeWidth="2.5" />
          <path d="M35 17v65" stroke="#E6E4F3" strokeWidth="2" />
          <path d="M43 32h20M43 43h20M43 54h12M43 65h8" stroke="#1E1B65" strokeWidth="2.5" opacity="0.65" />
          <path d="m61 60 24-31a5.5 5.5 0 0 1 9 7L70 67l-12 6 3-13Z" fill="#C8102E" stroke="#FFFFFF" strokeWidth="3" />
          <path d="m81 34 9 7" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="m61 60 9 7-12 6 3-13Z" fill="#1E1B65" />
          <path d="M78 78h15m-4-58 2-5" stroke="#1E1B65" strokeWidth="2.5" />
          <circle cx="17" cy="40" r="3" fill="#C8102E" opacity="0.65" />
        </>
      )}
      {type === "grammar" && (
        <>
          <rect x="17" y="20" width="47" height="49" rx="9" transform="rotate(-7 17 20)" fill="#FFFFFF" stroke="#1E1B65" strokeWidth="2.5" />
          <path d="m31 54 8-24 13 21m-17-5 12-2" stroke="#1E1B65" strokeWidth="3" />
          <rect x="51" y="37" width="42" height="43" rx="9" transform="rotate(7 51 37)" fill="#C8102E" />
          <path d="M75 56v14m0-10c-5-7-14-2-12 5 1 5 9 7 12 2" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="86" cy="23" r="12" fill="#1E1B65" />
          <path d="m81 23 3 3 6-7" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="m21 78 3 3m11-2v5" stroke="#C8102E" strokeWidth="2.5" />
        </>
      )}
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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
            <div>
              <h2 id="skills-title">O que vamos praticar hoje?</h2>
              <p>Da primeira escuta à construção de frases: escolha por onde começar.</p>
            </div>
            <span className={styles.skillsCount}>5 formas de evoluir</span>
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
                  <span className={styles.cardNumber} aria-hidden="true">0{index + 1}</span>
                  <div className={styles.iconBox}><SkillIcon type={skill.type} /></div>
                </div>
                <div className={styles.cardContent}>
                  <span className={styles.skillLabel}>{skill.label}</span>
                  <h3 id={`${skill.type}-title`}>{skill.name}</h3>
                  <p id={`${skill.type}-description`}>{skill.description}</p>
                </div>
                <span className={styles.practiceButton}>
                  {skill.action}
                  <ArrowIcon />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
