require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const fetch   = require("node-fetch");

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: "20kb" })); // Guard against huge payloads

// ── Helpers ────────────────────────────────────────────────────────────────

function validateMessage(message) {
  if (!message || typeof message !== "string") return "Message must be a non-empty string.";
  if (message.trim().length === 0)             return "Message cannot be blank.";
  if (message.length > 2000)                   return "Message exceeds 2000 character limit.";
  return null;
}

// ── Routes ─────────────────────────────────────────────────────────────────

app.get("/health", (req, res) => {
  res.json({ status: "ok", model: "llama-3.1-8b-instant", provider: "groq" });
});

app.post("/api/chat", async (req, res) => {
  const { message, history = [] } = req.body;

  // 1. Validate input
  const validationError = validateMessage(message);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  // 2. Check API key
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error("GROQ_API_KEY is not set");
    return res.status(500).json({ error: "Server is not configured. Contact the administrator." });
  }

  // 3. Sanitize history — only keep valid role/content pairs
  const sanitizedHistory = Array.isArray(history)
    ? history
        .filter((m) => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string")
        .slice(-10)
    : [];

  const messages = [
    { role: "system", content: "You are a helpful, concise and friendly assistant. Respond clearly and directly." },
    ...sanitizedHistory,
    { role: "user", content: message.trim() },
  ];

  // 4. Call Groq API with a timeout
  let response;
  try {
    const controller = new AbortController();
    const timeoutId  = setTimeout(() => controller.abort(), 25_000);

    response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method:  "POST",
      signal:  controller.signal,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model:       "llama-3.1-8b-instant",
        messages,
        max_tokens:  1000,
        temperature: 0.7,
      }),
    });

    clearTimeout(timeoutId);
  } catch (err) {
    if (err.name === "AbortError") {
      console.error("Groq request timed out");
      return res.status(504).json({ error: "AI service timed out. Please try again." });
    }
    console.error("Network error reaching Groq:", err.message);
    return res.status(502).json({ error: "Could not reach AI service. Check your connection." });
  }

  // 5. Handle non-OK HTTP from Groq
  if (!response.ok) {
    let errMsg = `Groq API error (${response.status})`;
    try {
      const errData = await response.json();
      if (errData?.error?.message) errMsg = errData.error.message;
    } catch { /* ignore parse error */ }

    console.error("Groq API error:", response.status, errMsg);

    const status = response.status === 401 ? 500 : response.status; // Don't leak 401 details
    return res.status(status).json({ error: errMsg });
  }

  // 6. Parse and return
  try {
    const data  = await response.json();
    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      console.error("Unexpected Groq response shape:", JSON.stringify(data));
      return res.status(500).json({ error: "Received an empty response from AI." });
    }

    return res.json({ reply, usage: data.usage });
  } catch (err) {
    console.error("Failed to parse Groq response:", err.message);
    return res.status(500).json({ error: "Failed to parse AI response." });
  }
});

// ── 404 catch-all ──────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ── Global error handler ───────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error." });
});

// ── Start ──────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`🔑 GROQ_API_KEY: ${process.env.GROQ_API_KEY ? "Configured ✓" : "MISSING ✗"}`);
});
