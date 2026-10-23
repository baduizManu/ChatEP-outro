import Link from "next/link";
import styles from "./grammar.module.css";

export const metadata = {
  title: "Grammar | ChatEP",
  description: "Aprenda estruturas do inglês com exemplos e exercícios de gramática.",
};

export default function GrammarLayout({ children }) {
  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#grammar-content">Ir para o conteúdo</a>
      <header className={styles.siteHeader}>
        <div className={styles.headerInner}>
          <Link href="/home" className={styles.logoLink} aria-label="ChatEP — início">
            <img src="/images/chatep-logo-light.png" alt="ChatEP" className={styles.logo} />
          </Link>
          <Link href="/practice" className={styles.backButton}><span aria-hidden="true">←</span> Voltar para a prática</Link>
        </div>
      </header>
      <main className={styles.pageInner} id="grammar-content">
        <section className={styles.hero} aria-labelledby="grammar-title">
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>Grammar · Estruturas do inglês</span>
            <h1 id="grammar-title">Cada regra, uma nova possibilidade.</h1>
            <p>Entenda as estruturas e encontre mais confiança para se expressar.</p>
          </div>
          <div className={styles.heroArtwork} aria-hidden="true"><GrammarArtwork /></div>
        </section>
        {children}
      </main>
    </div>
  );
}

function GrammarArtwork() {
  return (
    <svg viewBox="0 0 260 160" fill="none" focusable="false">
      <circle cx="138" cy="80" r="70" stroke="#7773AE" strokeOpacity=".35" strokeDasharray="4 8" />
      <g transform="rotate(-8 129 77)">
        <rect x="77" y="23" width="119" height="124" rx="14" fill="#121044" />
        <rect x="68" y="15" width="119" height="124" rx="14" fill="#F7F7FC" />
        <text x="90" y="59" fill="#1E1B65" fontSize="30" fontFamily="Arial, sans-serif" letterSpacing="-2">Aa</text>
        <path d="M92 78h68M92 94h43M92 110h59" stroke="#C3C4DD" strokeWidth="5" strokeLinecap="round" />
        <rect x="147" y="39" width="22" height="22" rx="6" fill="#E6E4F5" />
        <path d="m153 50 4 4 7-8" stroke="#1E1B65" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(8 185 106)">
        <rect x="143" y="91" width="82" height="45" rx="11" fill="#121044" />
        <rect x="137" y="85" width="82" height="45" rx="11" fill="#C8102E" />
        <path d="M152 100h24M152 110h34M191 100l5 5-5 5" stroke="#FFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M44 52h12M50 46v12" stroke="#E52C49" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="213" cy="34" r="4" fill="#E52C49" />
      <path d="M45 116c-4 5-4 10 1 14" stroke="#ADAAD6" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
