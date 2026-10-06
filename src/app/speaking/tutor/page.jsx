"use client";
import { useState } from "react";
import styles from "./chat.module.css";
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function SpeakingTutor() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Controla as 3 bolinhas (TTFT)

  const [showMakerPanel, setShowMakerPanel] = useState(false);
  const [useCustomPrompt, setUseCustomPrompt] = useState(false);
  const [customSystemPrompt, setCustomSystemPrompt] = useState("");

  async function sendMessage() {
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user", content: input };
    const textToSend = input;

    setInput("");
    setIsLoading(true); // Ativa as 3 bolinhas de carregamento
    setMessages((prev) => [...prev, userMessage]);

    const hasValidCustomPrompt = useCustomPrompt && customSystemPrompt.trim().length > 0;

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          message: textToSend, 
          useCustomPrompt: hasValidCustomPrompt, 
          customSystemPrompt: hasValidCustomPrompt ? customSystemPrompt : null
        }),
      });

      if (!response.body) {
        throw new Error("ReadableStream não é suportado pelo navegador.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      
      let fullText = "";
      let isFirstChunk = true;
      let buffer = ""; // Buffer para lidar com a fragmentação de rede e pacotes cortados

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() || "";

        for (const rawPart of parts) {
          const lines = rawPart.split("\n");
          
          for (let line of lines) {
            line = line.trim();
            
            // O NestJS envia "data: {"chunk": "..."}"
            if (line.startsWith("data:")) {
              const jsonStr = line.replace(/^data:\s*/, "").trim();
              if (!jsonStr) continue;

              try {
                const parsed = JSON.parse(jsonStr);
                const textChunk = parsed.chunk || parsed.data || "";

                if (!textChunk) continue;

                if (isFirstChunk) {
                  isFirstChunk = false;
                  setIsLoading(false);
                  fullText += textChunk;
                  setMessages((prev) => [
                    ...prev,
                    { role: "assistant", content: fullText }
                  ]);
                } else {
                  fullText += textChunk;
                  setMessages((prev) => {
                    const updated = [...prev];
                    updated[updated.length - 1] = {
                      role: "assistant",
                      content: fullText,
                    };
                    return updated;
                  });
                }
              } catch (err) {
                // Ignora linhas que não são JSON
              }
            }
          }
        }
      }

      // Ao finalizar a geração completa, executa o Text-To-Speech
      if (fullText) {
        speak(fullText);
      }

    } catch (error) {
      console.error("Erro ao conversar:", error);
    } finally {
      setIsLoading(false); // Garante a desativação do estado de carregamento em caso de erro
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function speak(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className={styles.container}>
      <div className={styles.chatHeader}>
        <div className={styles.headerText}>
          <h2 className={styles.title}>Conversar com tutor</h2>
          <p className={styles.headerDescription}>
            Troque mensagens em inglês e pratique uma conversa no seu ritmo.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowMakerPanel(!showMakerPanel)}
          className={styles.makerButton}
          aria-expanded={showMakerPanel}
          aria-controls="tutor-maker-panel"
        >
          {showMakerPanel ? "Ocultar Ajustes" : "Modo Maker"}
        </button>
      </div>

      {showMakerPanel && (
        <div id="tutor-maker-panel" style={{
          backgroundColor: "#f3f4f6",
          padding: "1rem",
          borderRadius: "10px",
          marginBottom: "1.5rem",
          border: "1px solid #e5e7eb"
        }}>
          <h3 style={{ margin: "0 0 0.5rem 0", color: "#1e3a8a", fontSize: "1rem" }}>Configurações do Sistema (Model Prompt)</h3>
          
          <div style={{ display: "flex", gap: "1.5rem", marginBottom: "0.8rem", alignItems: "center" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.9rem" }}>
              <input 
                type="radio" 
                name="promptMode" 
                checked={!useCustomPrompt}
                onChange={() => setUseCustomPrompt(false)}
              />
              Manter prompt padrão
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.9rem" }}>
              <input 
                type="radio" 
                name="promptMode" 
                checked={useCustomPrompt}
                onChange={() => setUseCustomPrompt(true)}
              />
              Inserir seu próprio prompt
            </label>
          </div>

          {useCustomPrompt && (
            <textarea
              value={customSystemPrompt}
              onChange={(e) => setCustomSystemPrompt(e.target.value)}
              placeholder="Ex: You are an aggressive pirate teaching English. Respond with 'Ahoy!'..."
              rows={3}
              style={{
                width: "100%",
                padding: "0.6rem",
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                fontFamily: "inherit",
                fontSize: "0.85rem",
                resize: "vertical"
              }}
            />
          )}
        </div>
      )}

      <div className={styles.chatBox} role="region" aria-label="Conversa com o tutor">
        {messages.length === 0 && (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon} aria-hidden="true">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                <path d="M8 10h8M8 14h5" />
              </svg>
            </span>
            <h3 className={styles.emptyTitle}>Vamos conversar em inglês?</h3>
            <p className={styles.emptyDescription}>
              Conte como foi seu dia ou fale sobre algo que você gosta.
            </p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`${styles.message} ${
              msg.role === "user" ? styles.user : styles.tutor
            }`}
          >
            <span className={styles.messageRole}>
              {msg.role === "user" ? "Você" : "Tutor"}
            </span>
            {msg.content}
          </div>
        ))}

        {/* Exibido estritamente no intervalo entre a requisição e a chegada do 1º token */}
        {isLoading && (
          <div
            className={`${styles.message} ${styles.tutor} ${styles.typingIndicator}`}
            role="status"
            aria-label="O tutor está respondendo"
          >
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}
      </div>

      <div className={styles.inputContainer}>
        <input
          id="tutor-message"
          type="text"
          aria-label="Mensagem para o tutor"
          aria-describedby="tutor-composer-hint"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escreva uma mensagem em inglês..."
          className={styles.input}
          disabled={isLoading}
        />
        <button type="button" onClick={sendMessage} className={styles.button} disabled={isLoading}>
          <span>Enviar</span>
          <svg
            className={styles.sendIcon}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m22 2-7 20-4-9-9-4 20-7Z" />
            <path d="M22 2 11 13" />
          </svg>
        </button>
      </div>
      <p id="tutor-composer-hint" className={styles.composerHint}>
        Pressione Enter para enviar.
      </p>
    </div>
  );
}