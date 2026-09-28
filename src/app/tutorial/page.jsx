import styles from './page.module.css';
import Link from 'next/link';

export default function Tutorial() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Como usar o <span className={styles.highlight}>ChatEP</span></h1>
          <p className={styles.subtitle}>
            Siga os passos abaixo para começar a praticar seu inglês de forma eficiente e acelerar seu aprendizado.
          </p>
        </div>

        <div className={styles.stepsList}>
          {/* Passo 1 */}
          <div className={styles.stepCard}>
            <div className={styles.stepNumber}>1</div>
            <div className={styles.stepContent}>
              <h2>Escolha uma habilidade</h2>
              <p>
                Na tela inicial, escolha qual habilidade você quer treinar: <strong>Listening</strong>, <strong>Speaking</strong>, <strong>Reading</strong> ou <strong>Writing</strong>.
              </p>
            </div>
          </div>

          {/* Passo 2 */}
          <div className={styles.stepCard}>
            <div className={styles.stepNumber}>2</div>
            <div className={styles.stepContent}>
              <h2>Pratique com exercícios</h2>
              <p>
                Acesse os exercícios disponíveis. No modo Speaking, grave sua voz e receba transcrição automática. Nos outros modos, leia ou escreva as respostas.
              </p>
            </div>
          </div>

          {/* Passo 3 */}
          <div className={styles.stepCard}>
            <div className={styles.stepNumber}>3</div>
            <div className={styles.stepContent}>
              <h2>Receba Feedback</h2>
              <p>
                Veja sua pontuação, os erros cometidos e dicas práticas de como melhorar sua fluência na próxima tentativa.
              </p>
            </div>
          </div>
        </div>

        {/* Botão de Ação */}
        <div className={styles.ctaContainer}>
          <Link href="/practice">
            <button className={styles.practiceBtn}>
              Começar a Praticar <span>→</span>
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}