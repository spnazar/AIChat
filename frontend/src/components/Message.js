import React from "react";
import { BotIcon, RetryIcon } from "./Icons";

const TypingDots = () => (
  <span className="flex gap-1.5 items-center py-0.5 px-1">
    <span className="w-1.5 h-1.5 rounded-full bg-[#7c6af7] animate-bounce1" />
    <span className="w-1.5 h-1.5 rounded-full bg-[#7c6af7] animate-bounce2" />
    <span className="w-1.5 h-1.5 rounded-full bg-[#7c6af7] animate-bounce3" />
  </span>
);

export const Message = ({ msg, onRetry }) => {
  const isUser = msg.role === "user";

  return (
    <div className={`flex gap-3 items-end animate-slide-up ${isUser ? "flex-row-reverse" : ""}`}>
      {/* Avatar */}
      <div className={`w-7 h-7 rounded-lg border flex items-center justify-center flex-shrink-0 text-[10px] font-bold tracking-widest
        ${isUser
          ? "bg-[rgba(124,106,247,0.15)] border-[rgba(124,106,247,0.35)] text-[#9585f9]"
          : "bg-[#0e0e1a] border-[#1e1e2e] text-[#7c6af7]"}`}>
        {isUser ? "YOU" : <BotIcon />}
      </div>

      {/* Bubble */}
      <div className={`max-w-[74%] px-4 py-3 rounded-2xl ${isUser ? "msg-bubble-user" : "msg-bubble-ai"}`}>
        {msg.loading ? (
          <TypingDots />
        ) : msg.error ? (
          // ── Error state ──────────────────────────────────────────────────
          <div className="flex flex-col gap-2">
            <p className="text-[12px] text-[#f76a6a] font-mono leading-relaxed">
              ⚠ {msg.error}
            </p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="self-start flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono text-[#f76a6a] border border-[rgba(247,106,106,0.3)] bg-[rgba(247,106,106,0.06)] hover:bg-[rgba(247,106,106,0.14)] transition-all"
              >
                <RetryIcon /> Retry
              </button>
            )}
          </div>
        ) : (
          // ── Normal message ────────────────────────────────────────────────
          <>
            <p className="text-[13.5px] text-[#ddddf0] font-mono leading-[1.7] whitespace-pre-wrap break-words">
              {msg.content}
            </p>
            <span className="block mt-2 text-[10px] text-[#3a3a52] text-right tabular-nums">
              {new Date(msg.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </>
        )}
      </div>
    </div>
  );
};
