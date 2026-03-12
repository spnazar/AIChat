import React, { useRef, useState, useCallback } from "react";
import "./App.css";

import { useChat }              from "./hooks/useChat";
import { useSpeechRecognition } from "./hooks/useSpeechRecognition";
import { Message }              from "./components/Message";
import { ChatInput }            from "./components/ChatInput";
import { ClearIcon }            from "./components/Icons";

const SUGGESTIONS = [
  "Explain quantum computing",
  "Write a Python script",
  "Plan my week",
];

export default function App() {
  const { messages, loading, sendMessage, clearMessages } = useChat();
  const [voiceError, setVoiceError] = useState("");
  const [toast, setToast]           = useState(null);
  const inputRef                    = useRef(null);
  const bottomRef                   = useRef(null);

  // Auto-scroll on new message
  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Show a dismissable toast notification
  const showToast = useCallback((message, type = "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const { listening, start: startVoice, stop: stopVoice, supported: voiceSupported } =
    useSpeechRecognition({
      onResult: (text) => {
        inputRef.current?.appendText(text);
        setVoiceError("");
      },
      onError: (err) => {
        setVoiceError(err);
        showToast(err, "error");
      },
    });

  const handleClear = () => {
    if (messages.length === 0) return;
    if (window.confirm("Clear the conversation?")) clearMessages();
  };

  // Retry: re-send the last user message
  const handleRetry = useCallback(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (lastUser) sendMessage(lastUser.content);
  }, [messages, sendMessage]);

  const isEmpty = messages.length === 0;

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto bg-[#0a0a0f]">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="header-blur flex items-center justify-between px-6 py-[14px] border-b border-[#18182a] sticky top-0 z-10">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#7c6af7] animate-pulse-dot" />
          <span className="font-display font-extrabold text-[17px] tracking-wide text-[#eeeef8]">
            AI Chat
          </span>
        </div>

        <div className="flex items-center gap-3">
          {messages.length > 0 && (
            <button
              onClick={handleClear}
              className="p-1.5 rounded-lg border border-[#1e1e2e] text-[#50506a] hover:border-[#f76a6a] hover:text-[#f76a6a] hover:bg-[rgba(247,106,106,0.08)] transition-all duration-200"
              title="Clear chat"
            >
              <ClearIcon />
            </button>
          )}
          <span className={`text-[10px] uppercase tracking-[0.15em] font-mono transition-all duration-300 ${
            loading ? "text-[#7c6af7]" : "text-[#2e2e42]"
          }`}>
            {loading ? "thinking…" : "online"}
          </span>
        </div>
      </header>

      {/* ── Messages ───────────────────────────────────────────────────── */}
      <main className="messages-scroll flex-1 overflow-y-auto px-5 py-7 flex flex-col gap-5">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center flex-1 gap-4 animate-fade-in">
            <div
              className="w-[72px] h-[72px] rounded-full mb-1 animate-float"
              style={{
                background: "radial-gradient(circle at 38% 38%, #9585f9 0%, #7c6af7 40%, transparent 72%)",
                boxShadow: "0 0 50px rgba(124,106,247,0.3), 0 0 100px rgba(124,106,247,0.1), inset 0 1px 0 rgba(255,255,255,0.1)",
              }}
            />
            <p className="font-display font-bold text-[22px] text-[#eeeef8] tracking-tight">
              What can I help with?
            </p>
            <p className="text-[12px] text-[#50506a] tracking-wide font-mono">
              Type below or tap the mic to speak
            </p>
            <div className="flex flex-wrap gap-2 justify-center mt-1">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => inputRef.current?.appendText(s)}
                  className="px-4 py-2 rounded-full text-[11px] font-mono text-[#8878f0] bg-[rgba(124,106,247,0.08)] border border-[rgba(124,106,247,0.18)] hover:bg-[rgba(124,106,247,0.16)] hover:border-[rgba(124,106,247,0.4)] hover:text-[#a394f8] transition-all duration-200 hover:-translate-y-px"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <Message
              key={i}
              msg={msg}
              onRetry={msg.error ? handleRetry : undefined}
            />
          ))
        )}
        <div ref={bottomRef} />
      </main>

      {/* ── Toast notification ─────────────────────────────────────────── */}
      {toast && (
        <div
          onClick={() => setToast(null)}
          className="mx-5 mb-2 px-4 py-2.5 rounded-xl bg-[rgba(247,106,106,0.08)] border border-[rgba(247,106,106,0.25)] text-[#f76a6a] text-[11px] font-mono cursor-pointer animate-slide-up flex items-center justify-between gap-3"
        >
          <span>⚠ {toast.message}</span>
          <span className="text-[#f76a6a] opacity-50 text-base leading-none">×</span>
        </div>
      )}

      {/* ── Input ──────────────────────────────────────────────────────── */}
      <footer className="px-5 pb-6 pt-3 border-t border-[#18182a] bg-[#0a0a0f]">
        <ChatInput
          ref={inputRef}
          onSend={sendMessage}
          loading={loading}
          listening={listening}
          onStartVoice={startVoice}
          onStopVoice={stopVoice}
          voiceSupported={voiceSupported}
        />
        <p className="text-center text-[10px] text-[#22223a] tracking-[0.12em] font-mono mt-3">
          Llama 3.1 via Groq · Web Speech API
        </p>
      </footer>
    </div>
  );
}
