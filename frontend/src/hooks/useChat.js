import { useState, useCallback } from "react";

const MAX_HISTORY = 10;

/**
 * Encapsulates all chat state and API communication.
 * Returns messages, loading state, sendMessage, clearMessages.
 */
export function useChat() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Build context for API — last N non-error messages
  const buildHistory = useCallback((msgs) =>
    msgs
      .filter((m) => !m.loading && !m.error)
      .slice(-MAX_HISTORY)
      .map(({ role, content }) => ({ role, content })),
    []
  );

  const sendMessage = useCallback(async (text) => {
    const trimmed = text?.trim();
    if (!trimmed || loading) return;

    const userMsg   = { role: "user",      content: trimmed, ts: Date.now() };
    const loadingMsg = { role: "assistant", content: "",      loading: true,  ts: Date.now() + 1 };

    setMessages((prev) => [...prev, userMsg, loadingMsg]);
    setLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId  = setTimeout(() => controller.abort(), 30_000); // 30s timeout

      const res = await fetch("/api/chat", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        signal:  controller.signal,
        body:    JSON.stringify({
          message: trimmed,
          history: buildHistory(
            // snapshot before adding the new user message
            messages.filter((m) => !m.loading)
          ),
        }),
      });

      clearTimeout(timeoutId);

      // Handle non-2xx HTTP
      if (!res.ok) {
        let errMsg = `Server error (${res.status})`;
        try {
          const errData = await res.json();
          if (errData?.error) errMsg = errData.error;
        } catch { /* response wasn't JSON */ }
        throw new Error(errMsg);
      }

      const data = await res.json();

      if (!data.reply) throw new Error("Empty response from server.");

      setMessages((prev) => replaceLast(prev, {
        role: "assistant",
        content: data.reply,
        ts: Date.now(),
      }));

    } catch (err) {
      let errorText;

      if (err.name === "AbortError") {
        errorText = "Request timed out (30s). Check your connection and try again.";
      } else if (!navigator.onLine) {
        errorText = "No internet connection.";
      } else {
        errorText = err.message || "Unknown error. Please try again.";
      }

      setMessages((prev) => replaceLast(prev, {
        role: "assistant",
        content: "",
        error: errorText,
        ts: Date.now(),
      }));
    } finally {
      setLoading(false);
    }
  }, [loading, messages, buildHistory]);

  const clearMessages = useCallback(() => setMessages([]), []);

  return { messages, loading, sendMessage, clearMessages };
}

// Replace the last message in array immutably
function replaceLast(arr, replacement) {
  const updated = [...arr];
  const idx = updated.findLastIndex((m) => m.loading);
  if (idx !== -1) updated[idx] = replacement;
  return updated;
}
