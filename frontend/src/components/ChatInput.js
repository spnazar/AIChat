import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from "react";
import { SendIcon, MicIcon, StopIcon } from "./Icons";

const MAX_CHARS = 2000;

export const ChatInput = forwardRef(({ onSend, loading, listening, onStartVoice, onStopVoice, voiceSupported }, ref) => {
  const [input, setInput]     = useState("");
  const [focused, setFocused] = useState(false);
  const textareaRef           = useRef(null);

  // Allow parent to append voice text
  useImperativeHandle(ref, () => ({
    appendText: (text) => {
      setInput((prev) => (prev ? prev + " " + text : text));
      textareaRef.current?.focus();
    },
  }));

  // Auto-resize
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 160) + "px";
  }, [input]);

  const handleSend = () => {
    if (!input.trim() || loading || input.length > MAX_CHARS) return;
    onSend(input);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const charsLeft = MAX_CHARS - input.length;
  const nearLimit = charsLeft < 200;
  const overLimit = charsLeft < 0;
  const canSend   = input.trim().length > 0 && !loading && !overLimit;

  return (
    <div>
      <div className={`flex items-end gap-2 bg-[#0e0e1a] rounded-2xl px-4 py-3 border transition-all duration-200
        ${listening
          ? "border-[#f76a6a] animate-listening-pulse"
          : focused
            ? "input-focused border-[#2e2b4a]"
            : "border-[#1a1a2a]"}`}>

        <textarea
          ref={textareaRef}
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={loading}
          placeholder={listening ? "Listening…" : "Message… (Enter to send, Shift+Enter for newline)"}
          className="flex-1 bg-transparent border-none outline-none text-[#ddddf0] font-mono text-[13.5px] leading-relaxed resize-none min-h-6 max-h-40 placeholder-[#2e2e42] disabled:opacity-40 overflow-hidden"
        />

        <div className="flex gap-1.5 items-center flex-shrink-0 pb-0.5">
          {voiceSupported && (
            <button
              onClick={listening ? onStopVoice : onStartVoice}
              disabled={loading}
              title={listening ? "Stop recording" : "Voice input"}
              className={`relative w-8 h-8 rounded-xl border flex items-center justify-center transition-all duration-200
                ${listening
                  ? "border-[#f76a6a] text-[#f76a6a] bg-[rgba(247,106,106,0.12)]"
                  : "border-[#1e1e2e] text-[#40405a] hover:border-[rgba(247,106,106,0.5)] hover:text-[#f76a6a] hover:bg-[rgba(247,106,106,0.08)]"}
                disabled:opacity-25 disabled:cursor-not-allowed`}
            >
              {listening ? <StopIcon /> : <MicIcon />}
              {listening && (
                <span className="absolute inset-[-5px] rounded-[15px] border-2 border-[#f76a6a] animate-expand pointer-events-none opacity-70" />
              )}
            </button>
          )}

          <button
            onClick={handleSend}
            disabled={!canSend}
            title="Send message"
            className="btn-send-shimmer w-8 h-8 rounded-xl bg-[#7c6af7] text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-px hover:shadow-[0_4px_20px_rgba(124,106,247,0.45)] disabled:opacity-20 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
          >
            <SendIcon />
          </button>
        </div>
      </div>

      {nearLimit && (
        <p className={`text-right text-[10px] font-mono mt-1.5 mr-1 transition-colors ${overLimit ? "text-[#f76a6a]" : "text-[#50506a]"}`}>
          {overLimit ? `${Math.abs(charsLeft)} chars over limit` : `${charsLeft} chars remaining`}
        </p>
      )}
    </div>
  );
});
