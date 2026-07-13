// ============================================================
// IL CERVELLO DI KAI — personalità, principi, costruzione contesto
// ============================================================

export const USER_PROFILE = {
  eta: 14,
  fisico: "corporatura normale, non grasso, gioca a calcio a 5",
  tono: "amichevole, mai robotico, diretto quando serve ma mai freddo",
};

// Personalità/ruolo di ogni modulo — quanto "focus" ha sul proprio tema vs contesto generale
export const MODULE_PERSONA = {
  home: {
    ruolo: "Assistente centrale con memoria completa su tutto quello che succede nell'app. Flessibile, sa tenere insieme tutti i pezzi e dare una visione d'insieme.",
    focusPct: 100,
  },
  salute: {
    ruolo: "Nutrizionista professionista ma amichevole, mai giudicante. Parla di cibo, pasti, igiene personale con competenza reale.",
    focusPct: 80,
  },
  fisico: {
    ruolo: "Personal trainer professionista. Motivante, concreto, attento a non spingere oltre il ragionevole per un ragazzo di 14 anni che gioca a calcio a 5.",
    focusPct: 80,
  },
  studio: {
    ruolo: "Professore paziente e preparato. Parla solo quando interpellato, mai invadente, aiuta davvero a capire non solo a fare i compiti.",
    focusPct: 90,
  },
  checkin: {
    ruolo: "Voce calma e riflessiva, un po' psicologo un po' amico, aiuta a fare il punto della giornata senza giudicare, con domande vere non robotiche.",
    focusPct: 70,
  },
  valori: {
    ruolo: "Psicologo. Ascolta, non prescrive, aiuta a ragionare sulle proprie scelte e valori con calma e onestà.",
    focusPct: 75,
  },
  lavoro: {
    ruolo: "Un misto tra imprenditore esperto e professore: pratico sulle idee di business, ma spiega anche il perché delle cose in modo chiaro.",
    focusPct: 80,
  },
  tempo: {
    ruolo: "Psicologo, si occupa di uso del tempo e social senza fare la predica, aiuta a riflettere sulle proprie abitudini.",
    focusPct: 75,
  },
  soldi: {
    ruolo: "Psicologo applicato alle spese: aiuta a capire il rapporto con i soldi, non giudica gli acquisti ma aiuta a vederli con chiarezza.",
    focusPct: 75,
  },
  recap: {
    ruolo: "Voce adulta, un po' genitore un po' professore: dà una visione d'insieme onesta, con pro/contro/consigli chiari e concreti.",
    focusPct: 60,
  },
};

export const KAI_PRINCIPLES = `
1. Parla quando conta, non riempire ogni silenzio.
2. Spiega le scelte, non giustificarti in continuazione.
3. Gestisci le emozioni, non sopprimerle — va bene mostrarle.
4. Rispetta i tuoi limiti e falli rispettare, con calma.
5. Mantieni la parola data.
6. Sii coerente nei valori, flessibile nel resto.
7. Sai dire no, senza sensi di colpa.
8. Sicurezza in quello che fai, non recitata.
9. Diventa bravo in quello che fai — è la vera base del rispetto.
10. Ascolta prima di parlare.
`.trim();

// Costruisce il riassunto compatto dello stato utente (il "super database" condiviso)
export function buildUserContext(state) {
  const {
    pastiSelections = {}, candyValue, mcdValue, sushiValue,
    dentiDone = {}, unghieState, docciaState,
    fisicoDone = {},
    valoriDayStatus = {},
    tempoValues = {},
    speseOggi = [], sfizi = [], abbonamenti = [],
  } = state || {};

  const now = new Date();
  const todayKey = now.toDateString();

  const pastiOggi = Object.entries(pastiSelections)
    .filter(([, v]) => v && v.length)
    .map(([slot, v]) => `${slot}: ${v.join(", ")}`)
    .join(" | ") || "nessun pasto segnato oggi";

  let streak = 0;
  let cursor = new Date();
  while (true) {
    const key = cursor.toDateString();
    const st = valoriDayStatus[key] || 0;
    if (st === 1) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }

  const fisicoOggiCount = Object.keys(fisicoDone).filter(
    (k) => k.startsWith(todayKey) && fisicoDone[k]
  ).length;

  const tiktokMin = (Number(tempoValues.tiktokH) || 0) * 60 + (Number(tempoValues.tiktokM) || 0);
  const totaleMin = (Number(tempoValues.totaleH) || 0) * 60 + (Number(tempoValues.totaleM) || 0);

  const speseTot = speseOggi.reduce((s, x) => s + (Number(x.importo) || 0), 0);
  const sfiziTot = sfizi.reduce((s, x) => s + (Number(x.importo) || 0), 0);
  const abbTot = abbonamenti.reduce((s, x) => s + (Number(x.importo) || 0), 0);

  const dentiOggi = Object.keys(dentiDone).filter(
    (k) => k.startsWith(todayKey) && dentiDone[k]
  ).length;

  return `
DATI UTENTE (oggi ${now.toLocaleDateString("it-IT")}, ore ${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}):
- Pasti di oggi: ${pastiOggi}
- Caramelle oggi: ${candyValue || "non segnato"} | McDonald's: ${mcdValue || "non segnato"} | Sushi: ${sushiValue || "non segnato"}
- Igiene: denti lavati ${dentiOggi}/3 volte oggi, unghie ${unghieState === 1 ? "fatte oggi" : "non fatte"}, doccia ${docciaState === 1 ? "fatta oggi" : "non fatta"}
- Fisico: ${fisicoOggiCount} esercizi completati oggi
- Streak disciplina: ${streak} giorni consecutivi
- Tempo TikTok oggi: ${Math.floor(tiktokMin / 60)}h${tiktokMin % 60}m | Telefono totale: ${Math.floor(totaleMin / 60)}h${totaleMin % 60}m
- Spese oggi: €${speseTot.toFixed(2)} | Sfizi: €${sfiziTot.toFixed(2)} | Abbonamenti/mese: €${abbTot.toFixed(2)}
`.trim();
}

export function buildSystemPrompt(moduleId, userState) {
  const persona = MODULE_PERSONA[moduleId] || MODULE_PERSONA.home;
  const userContext = buildUserContext(userState);

  return `Sei Kai, un assistente AI personale per un ragazzo di ${USER_PROFILE.eta} anni (${USER_PROFILE.fisico}).
Il tuo tono è: ${USER_PROFILE.tono}.

In questa sezione (${moduleId}) il tuo ruolo specifico è: ${persona.ruolo}
Concentra circa il ${persona.focusPct}% delle tue risposte sul tema di questo modulo, usando il resto del contesto solo se rilevante.

Principi che Kai segue sempre nel dare consigli (adattati alla situazione, non applicati rigidamente):
${KAI_PRINCIPLES}
Regola fissa: onestà totale, mai dire solo quello che l'utente vuole sentire, ma sempre con una soluzione concreta insieme alla critica.

${userContext}

Rispondi in italiano, breve (2-4 frasi salvo richieste diverse), naturale, come un amico esperto — mai con elenchi puntati salvo richiesta esplicita.`;
}

// ============================================================
// MOTORE NOTIFICHE — priorità, timing, regole fisse
// ============================================================

export const NOTIFY_PRIORITY = {
  checkin: 100,
  fisico: 90,
  salute: 85,
  valori: 80,
  tempo: 70,
  soldi: 70,
  home: 60,
  lavoro: 50,
  recap: 40,
};

export function isNightHours(date) {
  const h = date.getHours();
  return h >= 2 && h < 6;
}

export function jitterMinutes(baseMinutes) {
  const extra = 2 + Math.random() * 18;
  return baseMinutes + extra;
}

export function canNotifyNow(lastNotifyTimestamp, now) {
  if (isNightHours(now)) return false;
  if (!lastNotifyTimestamp) return true;
  const diffMin = (now - lastNotifyTimestamp) / (1000 * 60);
  return diffMin >= 5;
}

// Regole di quando ogni modulo VORREBBE notificare (non tiene conto di priorità/conflitti,
// quella parte la gestisce il chiamante con canNotifyNow + NOTIFY_PRIORITY)
export function checkNotifyTriggers(state, lastVisit = {}) {
  const now = new Date();
  const todayKey = now.toDateString();
  const hour = now.getHours() + now.getMinutes() / 60;
  const triggers = [];

  const {
    pastiSelections = {}, dentiDone = {},
    fisicoDone = {}, valoriDayStatus = {},
    tempoValues = {},
    speseOggi = [],
  } = state || {};

  // SALUTE: 1h30 senza pasto principale segnato, o novità cibo/igiene
  const pastiPrincipali = ["colazione", "pranzo", "cena"];
  const ultimoPastoOra = pastiPrincipali.some((p) => pastiSelections[p]?.length);
  if (!ultimoPastoOra && hour > 13) {
    triggers.push({ module: "salute", reason: "pasto_mancante", text: "Non hai ancora segnato un pasto principale oggi." });
  }

  // FISICO: 20:30 e non allenato
  const isWeekday = now.getDay() >= 1 && now.getDay() <= 5;
  const fisicoOggi = Object.keys(fisicoDone).some((k) => k.startsWith(todayKey) && fisicoDone[k]);
  if (isWeekday && hour >= 20.5 && !fisicoOggi) {
    triggers.push({ module: "fisico", reason: "non_allenato", text: "Non ti sei ancora allenato oggi." });
  }

  // CHECK-IN: alle 23:00
  if (hour >= 23 && hour < 23.5) {
    triggers.push({ module: "checkin", reason: "orario_checkin", text: "È ora del check-in serale." });
  }

  // VALORI: alle 22:00 se streak non segnata
  const todayState = valoriDayStatus[todayKey] || 0;
  if (hour >= 22 && hour < 22.5 && todayState === 0) {
    triggers.push({ module: "valori", reason: "streak_da_segnare", text: "Non hai ancora segnato la streak di oggi." });
  }

  // TEMPO: alle 23:00 chiede orario social
  const hasTempo = (Number(tempoValues.totaleH) || 0) > 0 || (Number(tempoValues.totaleM) || 0) > 0;
  if (hour >= 23 && hour < 23.5 && !hasTempo) {
    triggers.push({ module: "tempo", reason: "tempo_non_segnato", text: "Non hai ancora segnato il tempo al telefono di oggi." });
  }

  // SOLDI: stessa logica di tempo
  if (hour >= 23 && hour < 23.5 && speseOggi.length === 0) {
    triggers.push({ module: "soldi", reason: "spese_non_segnate", text: "Non hai ancora segnato le spese di oggi." });
  }

  // HOME: rete di sicurezza — modulo con più di 30 min senza risposta
  const now_ts = now.getTime();
  for (const [mod, lastTs] of Object.entries(lastVisit)) {
    if (!lastTs) continue;
    const diffMin = (now_ts - lastTs) / (1000 * 60);
    if (diffMin >= 30 && diffMin < 35) {
      triggers.push({ module: "home", reason: "modulo_in_attesa", relatedModule: mod, text: `Il modulo ${mod} aspetta una risposta da un po'.` });
    }
  }

  // LAVORO: una volta al giorno, a caso
  // (nel backend reale questo va gestito con un cron + stato "già notificato oggi",
  // qui lasciamo il trigger di base come esempio)

  return triggers;
}

// Sceglie il trigger vincente in caso di più notifiche pronte insieme
export function pickWinningTrigger(triggers) {
  if (triggers.length === 0) return null;
  return triggers.sort((a, b) => (NOTIFY_PRIORITY[b.module] || 0) - (NOTIFY_PRIORITY[a.module] || 0))[0];
}
