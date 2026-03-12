import { useRef, useState, useCallback } from "react";

/**
 * Hook for browser Web Speech API.
 * Calls onResult(transcript) on success, onError(message) on failure.
 */
export function useSpeechRecognition({ onResult, onError }) {
  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);

  const supported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const start = useCallback(() => {
    if (!supported) {
      onError?.("Speech recognition is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRecognition();

    rec.lang = "ru-RU";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.continuous = false;

    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);

    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      if (transcript) onResult?.(transcript);
    };

    rec.onerror = (e) => {
      setListening(false);
      const messages = {
        "not-allowed": "Microphone access denied. Allow it in browser settings.",
        "no-speech": "No speech detected. Please try again.",
        "network": "Network error during speech recognition.",
        "audio-capture": "No microphone found or it is unavailable.",
      };
      onError?.(messages[e.error] || `Speech error: ${e.error}`);
    };

    recognitionRef.current = rec;
    rec.start();
  }, [supported, onResult, onError]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  return { listening, start, stop, supported };
}
