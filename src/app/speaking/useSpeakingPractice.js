"use client";

import { useEffect, useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export function calculateSimilarity(promptText, userText) {
  if (!promptText || !userText) return "0.00";
  const cleanPrompt = promptText.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").split(/\s+/).filter(Boolean);
  const cleanUser = userText.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").split(/\s+/).filter(Boolean);
  let matches = 0;
  cleanPrompt.forEach((word) => {
    if (cleanUser.includes(word)) matches++;
  });
  if (cleanPrompt.length === 0) return "0.00";
  return ((matches / cleanPrompt.length) * 100).toFixed(2);
}

export default function useSpeakingPractice() {
  const [exercises, setExercises] = useState([]);
  const [loadingExercises, setLoadingExercises] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [phase, setPhase] = useState("idle");
  const [audioUrl, setAudioUrl] = useState(null);
  const [transcription, setTranscription] = useState("");
  const [similarity, setSimilarity] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);
  const activeRef = useRef(false);
  const generationRef = useRef(0);
  const phaseRef = useRef("idle");
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const requestRef = useRef(null);
  const audioUrlRef = useRef(null);
  const takeRef = useRef(null);
  const startedAtRef = useRef(0);
  const referenceSpeechRef = useRef(null);

  function stopReference() {
    if (referenceSpeechRef.current && typeof window !== "undefined") window.speechSynthesis?.cancel();
    referenceSpeechRef.current = null;
  }

  function updatePhase(value) {
    phaseRef.current = value;
    if (activeRef.current) setPhase(value);
  }

  function releaseMicrophone() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  function discardAudio() {
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = null;
    takeRef.current = null;
  }

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      generationRef.current++;
      requestRef.current?.abort();
      const recorder = recorderRef.current;
      if (recorder) {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.onerror = null;
        if (recorder.state !== "inactive") recorder.stop();
      }
      releaseMicrophone();
      discardAudio();
      stopReference();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingExercises(true);
    setLoadError("");
    async function loadExercises() {
      try {
        const response = await fetch("/exercises?type=speaking", { signal: controller.signal });
        if (!response.ok) throw new Error("load-failed");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("invalid-data");
        const validExercises = data.filter((exercise) => typeof exercise?.prompt === "string" && exercise.prompt.trim());
        if (!controller.signal.aborted) {
          setExercises(validExercises);
          setCurrentExerciseIndex(0);
        }
      } catch (failure) {
        if (!controller.signal.aborted) setLoadError("Não foi possível carregar os exercícios. Tente novamente.");
      } finally {
        if (!controller.signal.aborted) setLoadingExercises(false);
      }
    }
    loadExercises();
    return () => controller.abort();
  }, [loadAttempt]);

  useEffect(() => {
    if (phase !== "recording") return;
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 250);
    return () => clearInterval(timer);
  }, [phase]);

  async function transcribe(take, generation) {
    const controller = new AbortController();
    requestRef.current?.abort();
    requestRef.current = controller;
    setError("");
    updatePhase("processing");
    const formData = new FormData();
    formData.append("file", take.blob, "audio.webm");
    try {
      const response = await fetch(`${API_URL}/speaking/transcribe`, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("transcription-failed");
      const data = await response.json();
      const text = data.text || data.reply || "";
      if (typeof text !== "string" || !text.trim()) throw new Error("empty-transcription");
      if (!activeRef.current || generation !== generationRef.current) return;
      setTranscription(text);
      setSimilarity(calculateSimilarity(take.prompt, text));
    } catch (failure) {
      if (activeRef.current && generation === generationRef.current && !controller.signal.aborted) {
        setError(failure.message === "empty-transcription"
          ? "Não identificamos uma fala nesta gravação. Ouça o áudio e tente gravar novamente."
          : "Não foi possível transcrever seu áudio agora. Você pode tentar enviar esta gravação novamente.");
      }
    } finally {
      if (requestRef.current === controller) requestRef.current = null;
      if (activeRef.current && generation === generationRef.current) updatePhase("idle");
    }
  }

  async function startRecording() {
    if (phaseRef.current !== "idle" || similarity !== null) return;
    const prompt = exercises[currentExerciseIndex]?.prompt;
    if (!prompt) return;
    const generation = ++generationRef.current;
    stopReference();
    setError("");
    updatePhase("permission");
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        throw new Error("unsupported-recorder");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!activeRef.current || generation !== generationRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      const chunks = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = async () => {
        releaseMicrophone();
        if (recorderRef.current === recorder) recorderRef.current = null;
        if (!activeRef.current || generation !== generationRef.current) return;
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        if (!blob.size) {
          updatePhase("idle");
          setError("A gravação ficou vazia. Confira o microfone e tente novamente.");
          return;
        }
        discardAudio();
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        takeRef.current = { blob, prompt };
        setAudioUrl(url);
        await transcribe(takeRef.current, generation);
      };
      recorder.onerror = () => {
        if (!activeRef.current || generation !== generationRef.current) return;
        generationRef.current++;
        recorder.onstop = null;
        if (recorder.state !== "inactive") recorder.stop();
        releaseMicrophone();
        recorderRef.current = null;
        updatePhase("idle");
        setError("A gravação foi interrompida. Confira o microfone e tente novamente.");
      };
      recorder.start();
      discardAudio();
      setAudioUrl(null);
      setTranscription("");
      setSimilarity(null);
      setElapsed(0);
      startedAtRef.current = Date.now();
      updatePhase("recording");
    } catch (failure) {
      if (!activeRef.current || generation !== generationRef.current) return;
      releaseMicrophone();
      recorderRef.current = null;
      updatePhase("idle");
      const messages = {
        NotAllowedError: "Permita o acesso ao microfone no navegador para começar a gravar.",
        SecurityError: "Permita o acesso ao microfone no navegador para começar a gravar.",
        NotFoundError: "Nenhum microfone foi encontrado. Conecte um microfone e tente novamente.",
        NotReadableError: "Não conseguimos acessar o microfone. Confira se outro aplicativo está usando o dispositivo.",
      };
      setError(failure.message === "unsupported-recorder"
        ? "A gravação de áudio não está disponível neste navegador."
        : messages[failure.name] || "Não foi possível iniciar a gravação. Confira o microfone e tente novamente.");
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "recording") return;
    setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000));
    updatePhase("processing");
    recorder.stop();
    releaseMicrophone();
  }

  function clearTake() {
    if (phaseRef.current !== "idle") return;
    generationRef.current++;
    requestRef.current?.abort();
    requestRef.current = null;
    discardAudio();
    setAudioUrl(null);
    setTranscription("");
    setSimilarity(null);
    setElapsed(0);
    setError("");
    updatePhase("idle");
  }

  function listenToPrompt() {
    if (phaseRef.current !== "idle") return;
    const prompt = exercises[currentExerciseIndex]?.prompt;
    if (!prompt) return;
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
      setError("A reprodução da frase não está disponível neste navegador. Você pode continuar gravando sua voz.");
      return;
    }
    stopReference();
    setError("");
    const utterance = new SpeechSynthesisUtterance(prompt);
    utterance.lang = "en-US";
    utterance.onend = () => { if (referenceSpeechRef.current === utterance) referenceSpeechRef.current = null; };
    utterance.onerror = () => {
      if (referenceSpeechRef.current !== utterance) return;
      referenceSpeechRef.current = null;
      if (activeRef.current) setError("Não foi possível reproduzir a frase agora. Você pode continuar gravando sua voz.");
    };
    referenceSpeechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }

  function nextExercise() {
    if (phaseRef.current !== "idle") return;
    stopReference();
    if (currentExerciseIndex + 1 < exercises.length) {
      clearTake();
      setCurrentExerciseIndex((index) => index + 1);
    } else {
      setCompleted(true);
    }
  }

  function restart() {
    clearTake();
    setCurrentExerciseIndex(0);
    setCompleted(false);
  }

  function retryTranscription() {
    if (!takeRef.current || phaseRef.current !== "idle") return;
    transcribe(takeRef.current, ++generationRef.current);
  }

  return {
    exercises, loadingExercises, loadError, currentExerciseIndex, phase,
    recording: phase === "recording", loadingResponse: phase === "processing",
    audioUrl, transcription, similarity, elapsed, error, completed,
    startRecording, stopRecording, retry: clearTake, nextExercise, restart, listenToPrompt,
    retryTranscription, reloadExercises: () => setLoadAttempt((attempt) => attempt + 1),
  };
}
