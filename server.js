import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import {
  buildSystemPrompt,
  checkNotifyTriggers,
  pickWinningTrigger,
  canNotifyNow,
} from "./brain.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = "llama-3.3-70b-versatile";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json({ limit: "2mb" }));

// Tiene traccia in memoria dell'ultima notifica inviata per modulo (reset se il server riparte)
// In produzione andrebbe salvato su un vero database insieme ai dati utente.
const lastNotifyByModule = {};

// ---------------------------------------------------------
// POST /api/chat
// Riceve: { moduleId, message, history, userState }
// Risponde: { reply }
// ---------------------------------------------------------
app.post("/api/chat", async (req, res) => {
  try {
    const { moduleId, message, history = [], userState = {} } = req.body;

    if (!moduleId || !message) {
      return res.status(400).json({ error: "moduleId e message sono obbligatori" });
    }
    if (!GROQ_API_KEY) {
      return res.status(500).json({ error: "GROQ_API_KEY non configurata sul server" });
    }

    const systemPrompt = buildSystemPrompt(moduleId, userState);

    const messages = [
      { role: "system", content: systemPrompt },
      ...history.slice(-10).map((m) => ({
        role: m.from === "bot" ? "assistant" : "user",
        content: m.text || "",
      })),
      { role: "user", content: message },
    ];

    const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        max_tokens: 400,
        temperature: 0.8,
      }),
    });

    if (!groqResponse.ok) {
      const errText = await groqResponse.text();
      console.error("Errore Groq:", groqResponse.status, errText);
      return res.status(502).json({ error: "Errore nella risposta di Groq" });
    }

    const data = await groqResponse.json();
    const reply = data.choices?.[0]?.message?.content?.trim() || "Non sono riuscito a rispondere, riprova.";

    res.json({ reply });
  } catch (err) {
    console.error("Errore /api/chat:", err);
    res.status(500).json({ error: "Errore interno del server" });
  }
});

// ---------------------------------------------------------
// POST /api/check-notifications
// Riceve: { userState, lastVisit }
// Risponde: { notification: { module, text, reason } | null }
// Il frontend chiama questo endpoint periodicamente (es. ogni 2-3 minuti mentre l'app è aperta)
// ---------------------------------------------------------
app.post("/api/check-notifications", (req, res) => {
  try {
    const { userState = {}, lastVisit = {} } = req.body;

    const triggers = checkNotifyTriggers(userState, lastVisit);
    const winner = pickWinningTrigger(triggers);

    if (!winner) {
      return res.json({ notification: null });
    }

    const now = new Date();
    const lastTs = lastNotifyByModule[winner.module];

    if (!canNotifyNow(lastTs, now)) {
      return res.json({ notification: null });
    }

    lastNotifyByModule[winner.module] = now.getTime();
    res.json({ notification: winner });
  } catch (err) {
    console.error("Errore /api/check-notifications:", err);
    res.status(500).json({ error: "Errore interno del server" });
  }
});

// ---------------------------------------------------------
// GET /api/health — verifica che il server sia vivo
// ---------------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

process.on("uncaughtException", (err) => {
  console.error("Errore non gestito:", err);
});
process.on("unhandledRejection", (err) => {
  console.error("Promise rifiutata non gestita:", err);
});

app.listen(PORT, () => {
  console.log(`Kai backend in ascolto sulla porta ${PORT}`);
  console.log(`Node version: ${process.version}`);
  if (!GROQ_API_KEY) {
    console.warn("⚠️  ATTENZIONE: GROQ_API_KEY non impostata. Configura la variabile d'ambiente su Render.");
  } else {
    console.log("✓ GROQ_API_KEY configurata correttamente");
  }
});
