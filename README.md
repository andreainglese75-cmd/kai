# Kai Backend

Server che fa da tramite tra l'app Kai e Groq (Llama 3.3 70B). Serve perché l'app frontend (artifact/PWA) non può chiamare API esterne direttamente — questo backend nasconde la chiave Groq e gestisce anche la logica delle notifiche.

## Setup locale

1. Installa le dipendenze:
   ```
   npm install
   ```

2. Copia `.env.example` in `.env`:
   ```
   cp .env.example .env
   ```

3. Apri `.env` e inserisci la tua vera chiave Groq al posto di `inserisci_qui_la_tua_chiave_groq`.
   **Non condividere mai questo file, non caricarlo su GitHub.**

4. Avvia il server:
   ```
   npm start
   ```

Il server parte su `http://localhost:3001`. Prova che funzioni aprendo `http://localhost:3001/api/health` nel browser — deve rispondere `{"status":"ok", ...}`.

## Endpoint disponibili

### `POST /api/chat`
Manda un messaggio a Kai e riceve la risposta AI.

Corpo della richiesta:
```json
{
  "moduleId": "salute",
  "message": "Cosa dovrei mangiare stasera?",
  "history": [{ "from": "user", "text": "..." }, { "from": "bot", "text": "..." }],
  "userState": { "pastiSelections": {}, "fisicoDone": {}, "...": "..." }
}
```

Risposta:
```json
{ "reply": "Testo generato da Kai" }
```

### `POST /api/check-notifications`
Il frontend lo chiama periodicamente (ogni 2-3 minuti mentre l'app è aperta) per sapere se c'è una notifica da mostrare.

Corpo della richiesta:
```json
{
  "userState": { "...": "..." },
  "lastVisit": { "salute": 1234567890, "fisico": 1234567890 }
}
```

Risposta:
```json
{ "notification": { "module": "fisico", "reason": "non_allenato", "text": "..." } }
```
oppure `{ "notification": null }` se non c'è nulla da mostrare.

## Come pubblicarlo gratis (Render.com)

1. Crea un account su [render.com](https://render.com) (gratis)
2. Carica questa cartella su un repository GitHub (senza il file `.env`!)
3. Su Render: "New" → "Web Service" → collega il repository
4. Build command: `npm install`
5. Start command: `npm start`
6. Nelle "Environment Variables" di Render, aggiungi `GROQ_API_KEY` con la tua chiave vera
7. Deploy — Render ti darà un URL tipo `https://kai-backend.onrender.com`

Quel link è quello che il frontend userà per parlare con Kai.

## File .gitignore consigliato

Crea un file `.gitignore` con questo contenuto, per non caricare mai la chiave per sbaglio:
```
node_modules/
.env
```
