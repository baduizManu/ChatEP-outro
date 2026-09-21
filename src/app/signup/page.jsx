"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoginBtn } from "../LoginBtn";
import styles from "./signup.module.css";
import Link from "next/link";
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Erro ao criar conta");
      }

      // sucesso → manda para login
      router.push("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.left}>
        <div className={styles.logo}>
          <img src="/images/chatep-logo-light.png" alt="ChatEP" />
        </div>

        <h2 className={styles.title}>
          COMECE SUA <br /> JORNADA!
        </h2>

        <p className={styles.subtitle}>
          Crie sua conta e comece a praticar inglês de forma interativa com o
          ChatEP.
        </p>
        <div className={styles.heroImage}>
          <img
            src="/images/signup_hero.png"
            alt="Ilustração de início da jornada no ChatEP"
          />
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.mobileHeader}>
          <div className={styles.logo}>
            <img src="/images/chatep-logo.png" alt="ChatEP" />
          </div>
        </div>

        <div className={styles.signupContent}>
          <div className={styles.signupIntro}>
            <span className={styles.introAccent}></span>
            <h2>Crie sua conta</h2>
            <p>Comece sua jornada no inglês com o ChatEP.</p>
          </div>

          <form className={styles.form} onSubmit={handleSignup}>
            <label className={styles.font}>EMAIL</label>
            <input
              type="email"
              placeholder="Ex: name@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label className={styles.font}>SENHA</label>
            <input
              type="password"
              placeholder="**********************"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <p className={styles.error}>{error}</p>}

            <button type="submit" className={styles.loginBtn} disabled={loading}>
              {loading ? "CRIANDO..." : "CRIAR CONTA"}
            </button>

            <Link href="/home">
              <button type="button" className={styles.voltar}>
                Voltar para a tela inicial
              </button>
            </Link>
          </form>

          <div className={styles.divider}>OU</div>

          <LoginBtn />
        </div>
      </div>
    </div>
  );
  }