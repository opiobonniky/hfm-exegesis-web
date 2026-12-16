import { useEffect, useRef, useState } from "react";
import api from "@/services/api";

const clips = new Map<string, Blob>();
const pending = new Map<string, Promise<Blob>>();
let stopCurrent: (() => void) | undefined;
const primary = (language: string) => language.toLowerCase().split(/[-_]/)[0];
const deviceFirst = (language: string) => ["el", "he"].includes(primary(language));
const clipKey = (text: string, language: string) => JSON.stringify([language, text]);

function cloudClip(text: string, language: string, priority: "high" | "low") {
  const key = clipKey(text, language);
  const cached = clips.get(key);
  if (cached) return Promise.resolve(cached);
  const existing = pending.get(key);
  if (existing) return existing;
  const request = api.post<Blob>("/tts/speak", {
    text, lang: language, requireLanguage: true, priority,
    voiceId: primary(language) === "en" ? "bm_george" : undefined,
  }, { responseType: "blob", timeout: deviceFirst(language) ? 4000 : 3000 }).then(({ data }) => {
    if (!data.size || !data.type.startsWith("audio/")) throw new Error("No pronunciation audio");
    clips.set(key, data);
    if (clips.size > 48) clips.delete(clips.keys().next().value!);
    return data;
  }).finally(() => pending.delete(key));
  pending.set(key, request);
  return request;
}

let warming = false;
let warmRetryAt = 0;
export async function warmPronunciation(text: string, language: string) {
  if (!text || warming || stopCurrent || deviceFirst(language) || Date.now() < warmRetryAt) return;
  warming = true;
  try { await cloudClip(text, language, "low"); }
  catch { warmRetryAt = Date.now() + 30_000; }
  finally { warming = false; }
}

function playClip(blob: Blob, signal: AbortSignal, onStart: () => void) {
  return new Promise<void>((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const player = new Audio(url);
    let finished = false;
    const finish = (error?: Error) => {
      if (finished) return;
      finished = true;
      signal.removeEventListener("abort", stop);
      player.onplaying = player.onended = player.onerror = null;
      player.pause();
      player.removeAttribute("src");
      URL.revokeObjectURL(url);
      if (error) reject(error);
      else resolve();
    };
    const stop = () => finish();
    player.onplaying = onStart;
    player.onended = stop;
    player.onerror = () => finish(new Error("Audio playback failed"));
    signal.addEventListener("abort", stop, { once: true });
    void player.play().catch(finish);
  });
}

function playDevice(text: string, language: string, signal: AbortSignal, onStart: () => void) {
  const synth = window.speechSynthesis;
  const voices = synth?.getVoices() ?? [];
  const matching = voices.filter(voice => primary(voice.lang) === primary(language));
  const voice = matching.find(voice => voice.lang.toLowerCase() === language.toLowerCase()) ?? matching[0];
  if (!synth || (!voice && (voices.length || primary(language) !== primary(navigator.language)))) {
    return Promise.reject(new Error("No matching browser voice"));
  }
  return new Promise<void>((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    if (voice) utterance.voice = voice;
    const finish = () => {
      signal.removeEventListener("abort", stop);
      utterance.onstart = utterance.onend = utterance.onerror = null;
    };
    const stop = () => { finish(); synth.cancel(); resolve(); };
    utterance.onstart = onStart;
    utterance.onend = () => { finish(); resolve(); };
    utterance.onerror = () => { finish(); reject(new Error("Browser speech failed")); };
    signal.addEventListener("abort", stop, { once: true });
    synth.speak(utterance);
  });
}

export function useWordPronunciation() {
  const [state, setState] = useState<"idle" | "loading" | "playing" | "failed">("idle");
  const active = useRef<AbortController>();
  useEffect(() => () => active.current?.abort(), []);

  const play = async (text: string, language: string) => {
    if (active.current) {
      stopCurrent?.();
      return;
    }
    stopCurrent?.();
    const controller = new AbortController();
    const { signal } = controller;
    active.current = controller;
    const stop = () => {
      controller.abort();
      active.current = undefined;
      if (stopCurrent === stop) stopCurrent = undefined;
      setState("idle");
    };
    stopCurrent = stop;
    setState("loading");
    const onStart = () => { if (!signal.aborted) setState("playing"); };
    const device = () => playDevice(text, language, signal, onStart);
    const cloud = async () => {
      const blob = await cloudClip(text, language, "high");
      if (!signal.aborted) await playClip(blob, signal, onStart);
    };
    const preferDevice = deviceFirst(language) && !clips.has(clipKey(text, language));
    try {
      await (preferDevice ? device() : cloud());
    } catch {
      if (signal.aborted) return;
      try { await (preferDevice ? cloud() : device()); }
      catch { if (!signal.aborted) setState("failed"); return; }
    } finally {
      if (active.current === controller) active.current = undefined;
      if (stopCurrent === stop) stopCurrent = undefined;
    }
    if (!signal.aborted) setState("idle");
  };

  return { state, play };
}
