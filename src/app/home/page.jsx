"use client";

import styles from "./page.module.css";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: session, status } = useSession();

  const isLogged = status === "authenticated";
  const displayName =
    session?.user?.name || session?.user?.email?.split("@")[0] || "";

  return (
    <div className={styles.page}>
      {/* HEADER */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <Link href="/home">
            <img src="/images/chatep-logo-light.png" alt="ChatEP" />
          </Link>
        </div>

        {/* BOTÃO ☰ (mobile) */}
        <button
          className={styles.menuButton}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

        {/* NAV */}
        <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`}>
          <a href="/em-progresso">Produtos</a>
          <a href="/em-progresso">Tutorial</a>
          <a href="/sobre">Sobre</a>
        </nav>

        {/* ACTIONS */}
        <div
          className={`${styles.actions} ${menuOpen ? styles.actionsOpen : ""}`}
        >
          {!isLogged ? (
            <>
              <Link href="/login">
                <button className={styles.login}>Login</button>
              </Link>
              <Link href="/signup">
                <button className={styles.signup}>Signup</button>
              </Link>
            </>
          ) : (
            <>
              {/*/profile */}
              <Link href="/perfil">
                <button className={styles.profileBtn}>
                  Olá, {displayName}
                </button>
              </Link>

              <button
                className={styles.logout}
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                Logout
              </button>
            </>
          )}
        </div>
      </header>

      {/* MAIN */}
      <main className={styles.main}>
        <div className={styles.textLeft}>
          <span className={styles.heroAccent}></span>
          <h2>Conheça o ChatEP</h2>
          <p>
            Aprenda inglês de forma interativa praticando speaking, listening,
            reading, writing e grammar em uma experiência moderna, guiada e
            integrada.
          </p>

          <Link href={isLogged ? "/practice" : "/login"}>
            <button className={styles.practiceBtn}>
              Praticar <span>→</span>
            </button>
          </Link>
        </div>

        <div className={styles.imageRight}>
          <img src="/images/main_image.png" alt="Imagem explicativa" />
        </div>
      </main>
      {/* SECTION 1 - Listening */}
      <section className={styles.section}>
        <div className={styles.textLeft}>
          <div className={styles.listeningTitle}>
            <span className={styles.sectionAccent}></span>

            <h2>
              Pratique seu <span>Listening</span>
            </h2>
          </div>

          <p>
            Pratique sua compreensão auditiva com exercícios variados e áudios
            reais, acompanhados de perguntas para fixar o conteúdo.
          </p>

          <Link href="listening">
            <button className={styles.practiceBtn}>
              Praticar <span>→</span>
            </button>
          </Link>
        </div>

        <div className={`${styles.imageRight} ${styles.circle}`}>
          <img src="/images/Listening_image.png" alt="Imagem Listening" />
        </div>
      </section>

      {/* SECTION 2 - Speaking */}
      <section className={styles.section}>
        <div className={`${styles.imageLeft} ${styles.speakingImage}`}>
          <img src="/images/Speaking_image.png" alt="Imagem Speaking" />
        </div>

        <div className={styles.textRight}>
          <div className={styles.speakingTitle}>
            <span className={styles.sectionAccentRight}></span>

            <h2>
              Melhore seu <span>Speaking</span>
            </h2>
          </div>

          <p>
            Fale em inglês e receba transcrição automática e dicas de melhoria,
            ajudando você a ganhar confiança e fluência.
          </p>

          <Link href="/speaking/exercises">
            <button className={styles.practiceBtn}>
              Praticar <span>→</span>
            </button>
          </Link>
        </div>
      </section>
      {/* SECTION 3 - Reading */}
      <section className={styles.section}>
        <div className={styles.textLeft}>
          <div className={styles.readingTitle}>
            <span className={styles.sectionAccent}></span>

            <h2>
              Aprimore seu <span>Reading</span>
            </h2>
          </div>

          <p>
            Leia textos adaptados ao seu nível e aprimore seu vocabulário e
            interpretação de forma prática e guiada.
          </p>

          <Link href="reading">
            <button className={styles.practiceBtn}>
              Praticar <span>→</span>
            </button>
          </Link>
        </div>

        <div className={`${styles.imageRight} ${styles.circle}`}>
          <img src="/images/Reading_image2.png" alt="Imagem Reading" />
        </div>
      </section>

      {/* SECTION 4 - Writing */}
      <section className={styles.section}>
        <div className={`${styles.imageLeft} ${styles.circle}`}>
          <img src="/images/Writing_image.png" alt="Imagem Writing" />
        </div>

        <div className={styles.textRight}>
          <div className={styles.writingTitle}>
            <span className={styles.sectionAccentRight}></span>

            <h2>
              Desenvolva seu <span>Writing</span>
            </h2>
          </div>

          <p>
            Produza textos curtos e receba sugestões de correção para evoluir
            sua gramática e clareza na escrita.
          </p>

          <Link href="writing/exercises">
            <button className={styles.practiceBtn}>
              Praticar <span>→</span>
            </button>
          </Link>
        </div>
      </section>

      {/* SECTION 5 - English Grammar */}
      <section className={styles.section}>
        <div className={styles.textLeft}>
          <div className={styles.grammarTitle}>
            <span className={styles.sectionAccent}></span>

            <h2>
              Aprimore sua <span>English Grammar</span>
            </h2>
          </div>

          <p>
            Pratique as principais regras gramaticais do inglês e desenvolva mais
            segurança na construção de frases.
          </p>

          <Link href="/grammar" className={styles.practiceBtn}>
            Praticar <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div
          className={`${styles.imageRight} ${styles.circle} ${styles.grammarCircle}`}
        >
          <img
            src="/images/Grammar_image.png"
            alt="Imagem English Grammar"
          />
        </div>
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div className={styles.footerBrand}>
            <img
              src="/images/chatep-logo-light.png"
              alt="ChatEP"
              className={styles.footerLogo}
            />

            <p>
              Aprenda inglês de forma interativa, prática e guiada com o ChatEP.
            </p>
          </div>

          <div className={styles.footerColumn}>
            <h3>Navegação</h3>
            <Link href="/home">Home</Link>
            <a href="#sobre">Sobre</a>
            <a href="#produtos">Produtos</a>
          </div>

          <div className={styles.footerColumn}>
            <h3>Contato</h3>
            <span>codebyromulo@gmail.com</span>
            <span>+55 94 99207-6332</span>
          </div>

          <div className={styles.footerColumn}>
            <h3>Redes</h3>
            <span>GitHub</span>
            <span>LinkedIn</span>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <p>© 2025 - 2026 ChatEP. Todos os direitos reservados.</p>
        </div>
      </footer>
      </div>
      );
      }