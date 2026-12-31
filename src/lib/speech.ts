"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { pickVoice } from "./voices";

/** If nothing has started by now, the browser accepted the request but has no working voice. */
const START_TIMEOUT_MS = 3_000;

const isSupported = () =>
  "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";

const noSubscription = () => () => {};

export type Speech = {
  /** False when the browser has no speech feature at all. */
  supported: boolean;
  /** True when speech is missing, or was tried and never started. */
  unavailable: boolean;
  playing: string | null;
  play: (id: string, text: string) => void;
  stop: () => void;
};

export function useSpeech(language: string): Speech {
  // Assume support while rendering on the server, then correct it in the browser.
  const supported = useSyncExternalStore(noSubscription, isSupported, () => true);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const voices = useRef<SpeechSynthesisVoice[]>([]);
  // Also keeps the utterance alive: Chrome can drop it, and its events, if nothing refers to it.
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (!isSupported()) return;
    const synth = window.speechSynthesis;
    const load = () => {
      voices.current = synth.getVoices();
    };
    load();
    // Many browsers load voices late. Some older ones only support the on… property.
    if (synth.addEventListener) synth.addEventListener("voiceschanged", load);
    else synth.onvoiceschanged = load;
    return () => {
      synth.removeEventListener?.("voiceschanged", load);
      clearTimeout(timer.current);
      current.current = null;
      synth.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    clearTimeout(timer.current);
    current.current = null;
    setPlaying(null);
    if (isSupported()) window.speechSynthesis.cancel();
  }, []);

  // Must stay synchronous: iOS only allows speech directly inside a tap.
  const play = useCallback(
    (id: string, text: string) => {
      if (!isSupported()) return;
      const synth = window.speechSynthesis;
      clearTimeout(timer.current);
      if (synth.speaking || synth.pending) synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      const available = voices.current.length ? voices.current : synth.getVoices();
      const voice = pickVoice(available, language);
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang ?? "en-IN";
      utterance.rate = 0.85;

      const isCurrent = () => current.current === utterance;
      const finish = (didFail: boolean) => {
        if (!isCurrent()) return;
        clearTimeout(timer.current);
        current.current = null;
        setPlaying(null);
        if (didFail) setFailed(true);
      };
      utterance.onstart = () => {
        if (!isCurrent()) return;
        clearTimeout(timer.current);
        setFailed(false);
      };
      utterance.onend = () => finish(false);
      utterance.onerror = (event) =>
        finish(event.error !== "canceled" && event.error !== "interrupted");

      current.current = utterance;
      setPlaying(id);
      timer.current = setTimeout(() => {
        finish(true);
        synth.cancel();
      }, START_TIMEOUT_MS);

      try {
        synth.speak(utterance);
      } catch {
        finish(true);
      }
    },
    [language],
  );

  return { supported, unavailable: !supported || failed, playing, play, stop };
}
