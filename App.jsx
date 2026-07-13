import { useState, useEffect } from "react";
import { Menu, X, Send, Mic, Home, Apple, Dumbbell, BookOpen, ClipboardCheck, Compass, Briefcase, Clock, Wallet, BarChart3, Utensils, Soup, Drumstick, Egg, Fish, Beef, Bean, Sandwich, Salad, Carrot, Pizza, CakeSlice, Cookie, Plus, Sunrise, Moon, Check, Smartphone, ChevronLeft, Wrench, Bell, Sparkles } from "lucide-react";

// ============================================================
// IL CERVELLO — configurazione centrale di Kai
// ============================================================

// URL del backend Kai (vedi cartella kai-backend). Aggiorna questo link
// con quello vero dopo aver pubblicato il backend su Render/Railway.
const KAI_BACKEND_URL = "https://il-tuo-backend.onrender.com";

// Priorità notifiche: numero più alto = vince in caso di conflitto
const NOTIFY_PRIORITY = {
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

function isNightHours(date) {
  const h = date.getHours();
  return h >= 2 && h < 6;
}

function jitterMinutes(baseMinutes) {
  // varia sempre l'orario di 2-20 minuti in più, mai fisso
  const extra = 2 + Math.random() * 18;
  return baseMinutes + extra;
}

function canNotifyNow(lastNotifyTimestamp, now) {
  if (isNightHours(now)) return false;
  if (!lastNotifyTimestamp) return true;
  const diffMin = (now - lastNotifyTimestamp) / (1000 * 60);
  return diffMin >= 5; // mai due notifiche a meno di 5 minuti
}

async function askKai(moduleId, userMessage, userState, conversationHistory = []) {
  try {
    const response = await fetch(`${KAI_BACKEND_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        moduleId,
        message: userMessage,
        history: conversationHistory.slice(-10),
        userState,
      }),
    });
    if (!response.ok) throw new Error(`Backend error ${response.status}`);
    const data = await response.json();
    return data.reply || "Non sono riuscito a rispondere, riprova.";
  } catch (err) {
    console.error("Errore chiamata backend Kai:", err);
    return "Non riesco a connettermi al backend in questo momento. Controlla che sia online.";
  }
}

const FONT_LINK = "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap";
if (typeof document !== "undefined" && !document.getElementById("app-fonts")) {
  const link = document.createElement("link");
  link.id = "app-fonts";
  link.rel = "stylesheet";
  link.href = FONT_LINK;
  document.head.appendChild(link);
}

const MODULES = [
  { id: "home", label: "Home" },
  { id: "salute", label: "Salute" },
  { id: "fisico", label: "Fisico" },
  { id: "studio", label: "Studio" },
  { id: "checkin", label: "Check-in serale" },
  { id: "valori", label: "Disciplina & Valori" },
  { id: "lavoro", label: "Lavoro / Idee" },
  { id: "tempo", label: "Tempo / Social" },
  { id: "soldi", label: "Soldi / Costi" },
  { id: "recap", label: "Recap" },
];

const FOOD_COLAZIONE = [
  { label: "Latte e cereali", icon: Soup }, { label: "Latte e biscotti", icon: Cookie },
  { label: "Yogurt e frutta", icon: Apple }, { label: "Pane e marmellata", icon: Sandwich },
  { label: "Fette biscottate", icon: Cookie }, { label: "Brioche/cornetto", icon: CakeSlice },
  { label: "Uova", icon: Egg }, { label: "Toast salato", icon: Sandwich },
  { label: "Solo caffè/tè", icon: Soup }, { label: "Niente colazione", icon: X },
  { label: "Altro", icon: Plus },
];

const FOOD_PRANZO_CENA = [
  { label: "Pasta pomodoro", icon: Utensils }, { label: "Pasta pesto", icon: Utensils },
  { label: "Pasta in bianco", icon: Utensils }, { label: "Riso/risotto", icon: Utensils },
  { label: "Pasta ragù", icon: Utensils }, { label: "Minestrone", icon: Soup },
  { label: "Pollo", icon: Drumstick }, { label: "Uova", icon: Egg },
  { label: "Pesce", icon: Fish }, { label: "Carne rossa", icon: Beef },
  { label: "Legumi", icon: Bean }, { label: "Formaggio/affettati", icon: Sandwich },
  { label: "Insalata", icon: Salad }, { label: "Verdure cotte", icon: Carrot },
  { label: "Patate", icon: Carrot }, { label: "Pizza", icon: Pizza },
  { label: "Panino", icon: Sandwich }, { label: "Altro", icon: Plus },
];

const FOOD_SNACK = [
  { label: "Frutta", icon: Apple }, { label: "Yogurt", icon: Soup },
  { label: "Snack confezionato", icon: Cookie }, { label: "Frutta secca", icon: Bean },
  { label: "Biscotti", icon: Cookie }, { label: "Barretta", icon: CakeSlice },
  { label: "Panino piccolo", icon: Sandwich }, { label: "Niente", icon: X },
  { label: "Altro", icon: Plus },
];

const FOOD_MERENDA_SCUOLA = [
  { label: "Solita merenda", icon: Cookie },
  ...FOOD_SNACK,
];

const MODULE_ICON = {
  home: Home, salute: Apple, fisico: Dumbbell, studio: BookOpen, checkin: ClipboardCheck,
  valori: Compass, lavoro: Briefcase, tempo: Clock, soldi: Wallet, recap: BarChart3,
};

const SEED_MESSAGES = {
  home: [],
  salute: [
    { from: "bot", text: "Cosa hai mangiato a pranzo?" },
  ],
};

function GlassPanel({ children, className = "", style = {}, expanded = false }) {
  const radius = expanded ? "26px" : "999px";
  return (
    <div className="relative transition-all duration-300 ease-out" style={{ padding: "1.5px", borderRadius: radius }}>
      <div
        style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.25) 40%, rgba(255,255,255,0.7) 100%)",
          borderRadius: radius,
        }}
        className="absolute inset-0 pointer-events-none transition-all duration-300 ease-out"
      />
      <div
        style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.12) 45%, rgba(255,255,255,0.32) 100%)",
          backdropFilter: "blur(45px) saturate(200%) brightness(1.08)",
          WebkitBackdropFilter: "blur(45px) saturate(200%) brightness(1.08)",
          boxShadow: "0 8px 28px rgba(17,17,17,0.16), 0 2px 8px rgba(17,17,17,0.08), inset 0 1.5px 1px rgba(255,255,255,0.9), inset 0 -1px 2px rgba(17,17,17,0.04)",
          borderRadius: radius,
          ...style,
        }}
        className="relative overflow-hidden transition-all duration-300 ease-out"
      >
        <div
          style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.5) 0%, transparent 40%)" }}
          className="absolute inset-0 pointer-events-none"
        />
        <div className={`relative z-10 ${className}`}>
          {children}
        </div>
      </div>
    </div>
  );
}

function TypingIcon() {
  return (
    <div className="flex justify-start mb-2 -mt-2 px-1">
      <span className="typing-wrench-wrap relative flex items-center justify-center w-6 h-6">
        <Wrench size={14} strokeWidth={2} color="currentColor" />
      </span>
      <style>{`
        .typing-wrench-wrap {
          color: #111111;
          animation: wrenchWiggle 1.4s ease-in-out infinite, glowWhite 1.8s ease-in-out infinite;
        }
        @keyframes wrenchWiggle {
          0%, 100% { transform: rotate(-6deg); }
          50% { transform: rotate(6deg); }
        }
        @keyframes glowWhite {
          0%, 100% { color: #111111; filter: drop-shadow(0 0 0px rgba(255,255,255,0)); }
          50% { color: #ffffff; filter: drop-shadow(0 0 1.5px rgba(255,255,255,0.4)); }
        }
      `}</style>
    </div>
  );
}

function VoiceBubble({ duration }) {
  const bars = [6, 14, 9, 18, 11, 20, 8, 15, 10, 6];
  return (
    <div className="flex items-center gap-2 min-w-[140px]">
      <div style={{ backgroundColor: "rgba(255,255,255,0.4)" }} className="w-8 h-8 rounded-full flex items-center justify-center shrink-0">
        <Mic size={14} />
      </div>
      <div className="flex items-center gap-[3px] flex-1 h-6">
        {bars.map((h, i) => (
          <div key={i} className="w-[3px] rounded-full bg-current opacity-80" style={{ height: `${h}px` }} />
        ))}
      </div>
      <span className="text-xs opacity-80 shrink-0">{duration}</span>
    </div>
  );
}

function ProjectsList({ projects, onOpen, onNew, showNewForm, newName, setNewName, newDesc, setNewDesc, onConfirmNew, onCancelNew }) {
  const maxReached = projects.length >= 4;
  return (
    <div className="flex flex-col gap-3 px-6 pt-6 pb-6">
      <div className="text-black font-bold text-base text-center mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        I tuoi progetti
      </div>

      {projects.map((p) => (
        <button
          key={p.id}
          onClick={() => onOpen(p.id)}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.3)" }}
          className="w-full rounded-2xl border-2 flex items-start px-4 py-3 gap-3 shadow-sm active:scale-[0.97] transition-all duration-150 text-left"
        >
          <Briefcase size={20} color="#111111" className="mt-0.5 shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="text-black font-semibold text-[15px] truncate" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{p.name}</span>
            {p.description && (
              <span className="text-slate-500 text-[12px] leading-snug line-clamp-2">{p.description}</span>
            )}
          </div>
        </button>
      ))}

      {showNewForm ? (
        <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.35)" }} className="w-full rounded-2xl border-2 p-3 flex flex-col gap-2.5">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nome del progetto..."
            autoComplete="off"
            enterKeyHint="next"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", borderColor: "rgba(17,17,17,0.25)" }}
            className="w-full h-11 rounded-xl border-2 px-3 text-[15px] text-black bg-transparent outline-none placeholder:text-slate-400"
          />
          <textarea
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Descrivi in poche parole di cosa parla questo progetto..."
            autoComplete="off"
            enterKeyHint="done"
            rows={3}
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", borderColor: "rgba(17,17,17,0.25)" }}
            className="w-full rounded-xl border-2 px-3 py-2.5 text-[14px] text-black bg-transparent outline-none placeholder:text-slate-400 resize-none"
          />
          <div className="flex gap-2">
            <button
              onClick={onCancelNew}
              style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.3)" }}
              className="flex-1 h-10 rounded-xl border-2 text-black font-semibold text-[14px] active:scale-95 transition-all duration-150"
            >
              Annulla
            </button>
            <button
              onClick={onConfirmNew}
              disabled={!newName.trim()}
              style={{ backgroundColor: newName.trim() ? "#111111" : "rgba(17,17,17,0.25)" }}
              className="flex-1 h-10 rounded-xl text-white font-semibold text-[14px] active:scale-95 transition-all duration-150"
            >
              Crea
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={onNew}
          disabled={maxReached}
          style={{
            backgroundColor: maxReached ? "rgba(17,17,17,0.06)" : "rgba(255,255,255,0.9)",
            borderColor: maxReached ? "rgba(17,17,17,0.15)" : "rgba(17,17,17,0.4)",
          }}
          className="w-full h-16 rounded-2xl border-2 border-dashed flex items-center justify-center gap-2 shadow-sm active:scale-[0.97] transition-all duration-150"
        >
          <Plus size={20} color={maxReached ? "rgba(17,17,17,0.35)" : "#111111"} />
          <span style={{ color: maxReached ? "rgba(17,17,17,0.35)" : "#111111", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[15px]">
            {maxReached ? "Limite di 4 progetti raggiunto" : "Nuovo progetto"}
          </span>
        </button>
      )}
    </div>
  );
}

function RecapAdvices({ data }) {
  const { pastiSelections, fisicoDone, valoriDayStatus, tempoValues, speseOggi, sfizi } = data;

  const pastiCount = Object.values(pastiSelections || {}).flat().filter(Boolean).length;
  const fisicoCount = Object.values(fisicoDone || {}).filter(Boolean).length;
  let streak = 0;
  let cursor = new Date();
  while (true) {
    const key = cursor.toDateString();
    const state = (valoriDayStatus || {})[key] || 0;
    if (state === 1) { streak++; cursor.setDate(cursor.getDate() - 1); } else break;
  }
  const tiktokMin = (Number(tempoValues?.tiktokH) || 0) * 60 + (Number(tempoValues?.tiktokM) || 0);
  const speseTot = (speseOggi || []).reduce((s, x) => s + (Number(x.importo) || 0), 0) + (sfizi || []).reduce((s, x) => s + (Number(x.importo) || 0), 0);

  const advices = [
    pastiCount === 0
      ? "Non hai ancora segnato nulla in Salute oggi: prova a farlo per avere un quadro più completo."
      : pastiCount < 3
      ? "Hai segnato pochi pasti oggi. Completa colazione, pranzo e cena per un recap più preciso."
      : "Buona costanza nel segnare i pasti oggi, continua così.",
    fisicoCount === 0
      ? "Nessun esercizio segnato in Fisico oggi: anche una sessione breve fa la differenza."
      : "Hai fatto attività fisica oggi, ottimo lavoro sulla costanza.",
    streak === 0
      ? "La tua streak in Disciplina & Valori è a zero: un check-in oggi può farla ripartire."
      : streak < 3
      ? `Streak a ${streak} ${streak === 1 ? "giorno" : "giorni"}: un altro paio di giorni e diventa un'abitudine solida.`
      : `Streak a ${streak} giorni, davvero buono: non interromperla proprio ora.`,
    tiktokMin === 0
      ? "Non hai ancora segnato il tempo su TikTok oggi: tienilo d'occhio in Tempo/Social."
      : tiktokMin >= 90
      ? `Circa ${Math.round(tiktokMin / 60)}h su TikTok oggi: potresti provare a ridurlo leggermente domani.`
      : "Il tempo su TikTok oggi sembra sotto controllo.",
    speseTot === 0
      ? "Nessuna spesa segnata oggi in Soldi/Costi: ricordati di aggiornarlo per tenere sotto controllo il budget."
      : speseTot >= 30
      ? `Hai speso circa €${speseTot.toFixed(0)} oggi tra spese e sfizi: dai un'occhiata a cosa ha pesato di più.`
      : `Spese contenute oggi (€${speseTot.toFixed(0)}), buon controllo del budget.`,
  ];

  return (
    <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-3 mt-1">
      <div className="text-black font-bold text-[13px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>5 consigli per te</div>
      {advices.map((a, i) => (
        <div key={i} className="flex items-start gap-2.5">
          <span style={{ backgroundColor: "#111111", fontFamily: "'Space Grotesk', sans-serif" }} className="text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
          <span className="text-black text-[12.5px] leading-snug">{a}</span>
        </div>
      ))}
    </div>
  );
}

function RecapChoice({ onChoose, statsData }) {
  return (
    <div className="flex flex-col gap-3 px-6 pt-6">
      <div className="text-black font-bold text-base text-center mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        Cosa vuoi vedere?
      </div>
      <div className="flex gap-3">
        <button
          onClick={() => onChoose("dati")}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.4)" }}
          className="flex-1 h-28 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150"
        >
          <BarChart3 size={24} color="#111111" />
          <span style={{ color: "#000000", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[15px]">Dati</span>
        </button>
        <button
          onClick={() => onChoose("chat")}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.4)" }}
          className="flex-1 h-28 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150"
        >
          <Send size={24} color="#111111" />
          <span style={{ color: "#000000", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[15px]">Chat</span>
        </button>
      </div>
      <RecapAdvices data={statsData} />
    </div>
  );
}

function RecapStat({ icon: Icon, label, value, wide }) {
  return (
    <div
      style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.22)" }}
      className={`rounded-2xl border-2 p-3 flex ${
        wide ? "flex-row items-center gap-3 justify-start text-left" : "flex-col items-center justify-center gap-1 text-center"
      } ${wide ? "col-span-2" : ""}`}
    >
      <Icon size={wide ? 22 : 20} color="#111111" />
      <div className={`flex ${wide ? "flex-row items-baseline gap-2" : "flex-col items-center"}`}>
        <span className="text-black font-bold text-[19px] leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{value}</span>
        <span className="text-slate-500 text-[11px] leading-tight">{label}</span>
      </div>
    </div>
  );
}

function RecapData({ onGoChat, statsData }) {
  const { pastiSelections, fisicoDone, valoriDayStatus, tempoValues, speseOggi, sfizi, abbonamenti, dentiDone, unghieState, docciaState, candyValue, mcdValue, sushiValue } = statsData || {};

  const pastiCount = Object.values(pastiSelections || {}).flat().filter(Boolean).length;
  const pastiSlotsCompilati = Object.values(pastiSelections || {}).filter((v) => v && v.length > 0).length;

  const fisicoEntries = Object.entries(fisicoDone || {}).filter(([, v]) => v);
  const fisicoCount = fisicoEntries.length;
  const mattinaCount = fisicoEntries.filter(([k]) => k.includes("-mattina-")).length;
  const seraCount = fisicoEntries.filter(([k]) => k.includes("-sera-")).length;

  let streak = 0;
  let cursor = new Date();
  while (true) {
    const key = cursor.toDateString();
    const state = (valoriDayStatus || {})[key] || 0;
    if (state === 1) { streak++; cursor.setDate(cursor.getDate() - 1); } else break;
  }

  const tiktokMin = (Number(tempoValues?.tiktokH) || 0) * 60 + (Number(tempoValues?.tiktokM) || 0);
  const totaleMin = (Number(tempoValues?.totaleH) || 0) * 60 + (Number(tempoValues?.totaleM) || 0);

  const totOggi = (speseOggi || []).reduce((s, x) => s + (Number(x.importo) || 0), 0);
  const totSfizi = (sfizi || []).reduce((s, x) => s + (Number(x.importo) || 0), 0);
  const totAbbonamenti = (abbonamenti || []).reduce((s, x) => s + (Number(x.importo) || 0), 0);

  const todayKey = new Date().toDateString();
  const dentiOggi = Object.keys(dentiDone || {}).filter((k) => k.startsWith(todayKey) && dentiDone[k]).length;

  return (
    <div className="px-3 py-3 h-full flex flex-col overflow-y-auto">
      <div className="grid grid-cols-2 gap-2.5">
        <RecapStat icon={Apple} label="Pasti/voci segnate" value={String(pastiCount)} />
        <RecapStat icon={Utensils} label="Pasti compilati" value={`${pastiSlotsCompilati}/11`} />
        <RecapStat icon={Cookie} label="Caramelle oggi" value={candyValue || "—"} wide />
        <RecapStat icon={Utensils} label="McDonald's" value={mcdValue || "—"} />
        <RecapStat icon={Fish} label="Sushi" value={sushiValue || "—"} />

        <RecapStat icon={Dumbbell} label="Esercizi fatti" value={String(fisicoCount)} />
        <RecapStat icon={Sunrise} label="Mattina" value={String(mattinaCount)} />
        <RecapStat icon={Moon} label="Sera" value={String(seraCount)} />
        <RecapStat icon={ClipboardCheck} label="Denti oggi" value={`${dentiOggi}/3`} />
        <RecapStat icon={Dumbbell} label="Streak giorni" value={String(streak)} />

        <RecapStat icon={Clock} label="TikTok oggi" value={`${Math.floor(tiktokMin / 60)}h ${tiktokMin % 60}m`} wide />
        <RecapStat icon={Smartphone} label="Telefono tot." value={`${Math.floor(totaleMin / 60)}h ${totaleMin % 60}m`} wide />

        <RecapStat icon={Wallet} label="Speso oggi" value={`€${totOggi.toFixed(0)}`} />
        <RecapStat icon={Cookie} label="Sfizi" value={`€${totSfizi.toFixed(0)}`} />
        <RecapStat icon={ClipboardCheck} label="Abbonamenti/mese" value={`€${totAbbonamenti.toFixed(0)}`} wide />

        <RecapStat icon={ClipboardCheck} label="Unghie oggi" value={unghieState === 1 ? "Fatto" : unghieState === 2 ? "No" : "—"} />
        <RecapStat icon={ClipboardCheck} label="Doccia oggi" value={docciaState === 1 ? "Fatta" : docciaState === 2 ? "No" : "—"} />
      </div>
    </div>
  );
}

const NUTRITION_MAP = {
  "Latte e cereali": { carb: 60, prot: 20, zucc: 45, salute: 55 },
  "Latte e biscotti": { carb: 65, prot: 15, zucc: 60, salute: 40 },
  "Yogurt e frutta": { carb: 40, prot: 25, zucc: 35, salute: 80 },
  "Pane e marmellata": { carb: 70, prot: 10, zucc: 55, salute: 45 },
  "Fette biscottate": { carb: 65, prot: 12, zucc: 40, salute: 50 },
  "Brioche/cornetto": { carb: 55, prot: 8, zucc: 50, salute: 30 },
  "Uova": { carb: 5, prot: 60, zucc: 2, salute: 75 },
  "Toast salato": { carb: 50, prot: 30, zucc: 8, salute: 50 },
  "Solo caffè/tè": { carb: 5, prot: 2, zucc: 10, salute: 60 },
  "Niente colazione": { carb: 0, prot: 0, zucc: 0, salute: 35 },
  "Pasta pomodoro": { carb: 70, prot: 15, zucc: 15, salute: 65 },
  "Pasta pesto": { carb: 65, prot: 12, zucc: 5, salute: 55 },
  "Pasta in bianco": { carb: 75, prot: 12, zucc: 3, salute: 55 },
  "Riso/risotto": { carb: 70, prot: 10, zucc: 5, salute: 60 },
  "Pasta ragù": { carb: 60, prot: 25, zucc: 10, salute: 55 },
  "Minestrone": { carb: 30, prot: 15, zucc: 10, salute: 90 },
  "Pollo": { carb: 2, prot: 70, zucc: 0, salute: 85 },
  "Pesce": { carb: 2, prot: 65, zucc: 0, salute: 90 },
  "Carne rossa": { carb: 2, prot: 65, zucc: 0, salute: 60 },
  "Legumi": { carb: 40, prot: 45, zucc: 5, salute: 90 },
  "Formaggio/affettati": { carb: 5, prot: 40, zucc: 3, salute: 50 },
  "Insalata": { carb: 10, prot: 10, zucc: 5, salute: 95 },
  "Verdure cotte": { carb: 15, prot: 8, zucc: 8, salute: 92 },
  "Patate": { carb: 65, prot: 8, zucc: 5, salute: 60 },
  "Pizza": { carb: 60, prot: 20, zucc: 10, salute: 45 },
  "Panino": { carb: 55, prot: 20, zucc: 8, salute: 50 },
  "Altro": { carb: 40, prot: 20, zucc: 20, salute: 55 },
  "Frutta": { carb: 25, prot: 3, zucc: 45, salute: 90 },
  "Yogurt": { carb: 20, prot: 20, zucc: 30, salute: 75 },
  "Snack confezionato": { carb: 55, prot: 8, zucc: 60, salute: 20 },
  "Frutta secca": { carb: 20, prot: 25, zucc: 15, salute: 75 },
  "Biscotti": { carb: 65, prot: 8, zucc: 55, salute: 25 },
  "Barretta": { carb: 50, prot: 15, zucc: 50, salute: 30 },
  "Panino piccolo": { carb: 50, prot: 18, zucc: 8, salute: 50 },
  "Niente": { carb: 0, prot: 0, zucc: 0, salute: 35 },
};

function generateWeekHistory(todaySelections) {
  // Storico demo ultima settimana (finché non colleghiamo salvataggio reale multi-giorno)
  const giorni = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
  const demoPools = [
    ["Pasta pomodoro", "Pollo", "Insalata"],
    ["Latte e cereali", "Pizza", "Yogurt"],
    ["Uova", "Pesce", "Verdure cotte"],
    ["Brioche/cornetto", "Panino", "Snack confezionato"],
    ["Yogurt e frutta", "Pasta ragù", "Frutta"],
    ["Pane e marmellata", "Carne rossa", "Patate"],
    ["Minestrone", "Legumi", "Insalata"],
  ];
  const today = new Date().getDay();
  const todayIdx = today === 0 ? 6 : today - 1;

  return giorni.map((g, i) => {
    const foods = i === todayIdx ? Object.values(todaySelections).flat().filter(Boolean) : demoPools[i];
    const data = (foods.length ? foods : ["Altro"]).map((f) => NUTRITION_MAP[f] || { carb: 40, prot: 20, zucc: 20, salute: 55 });
    const avg = (key) => Math.round(data.reduce((s, d) => s + d[key], 0) / data.length);
    return {
      giorno: g,
      isToday: i === todayIdx,
      carb: avg("carb"), prot: avg("prot"), zucc: avg("zucc"), salute: avg("salute"),
      count: foods.length,
    };
  });
}

function SaluteNutritionSummary({ selections }) {
  const allChosen = Object.values(selections).flat().filter(Boolean);
  const week = generateWeekHistory(selections);
  const todayData = week.find((w) => w.isToday);

  if (allChosen.length === 0) {
    return (
      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="mx-2 mt-2 rounded-2xl border-2 p-6 text-center">
        <span className="text-slate-500 text-[13px]">Segna cosa hai mangiato per vedere il riepilogo nutrizionale.</span>
      </div>
    );
  }

  const carb = todayData.carb, prot = todayData.prot, zucc = todayData.zucc, saluteScore = todayData.salute;
  const weekAvgSalute = Math.round(week.reduce((s, w) => s + w.salute, 0) / week.length);
  const bestDay = [...week].sort((a, b) => b.salute - a.salute)[0];
  const worstDay = [...week].sort((a, b) => a.salute - b.salute)[0];
  const healthColor = "#111111";

  const macroTotal = carb + prot + zucc || 1;
  const macros = [
    { label: "Carboidrati", value: carb, pct: Math.round((carb / macroTotal) * 100), color: "#111111" },
    { label: "Proteine", value: prot, pct: Math.round((prot / macroTotal) * 100), color: "#4B4B4B" },
    { label: "Zuccheri", value: zucc, pct: Math.round((zucc / macroTotal) * 100), color: "#9CA3AF" },
  ];

  // Consigli concreti basati sui numeri
  const advices = [];
  if (zucc > 45) advices.push("Gli zuccheri di oggi sono alti (" + zucc + "%). Prova a sostituire uno snack dolce con frutta o yogurt naturale.");
  if (prot < 20) advices.push("Le proteine sono un po' basse (" + prot + "%). Aggiungere uova, pesce o legumi ad un pasto aiuterebbe.");
  if (carb > 65) advices.push("Tanti carboidrati oggi (" + carb + "%). Va bene se ti alleni, altrimenti prova a bilanciare con più verdure.");
  if (saluteScore < 45) advices.push("Il punteggio di oggi è basso. Il " + bestDay.giorno + " hai fatto " + bestDay.salute + "%: cosa hai mangiato di diverso quel giorno?");
  if (advices.length === 0) advices.push("Buon equilibrio oggi! Continua così, la varietà è quello che conta di più.");

  return (
    <div className="w-full px-2 mt-2 flex flex-col gap-3 pb-2">
      {/* Punteggio oggi + media settimana */}
      <div className="flex gap-3">
        <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="flex-1 rounded-2xl border-2 p-4 flex items-center gap-3">
          <div className="relative w-14 h-14 shrink-0">
            <svg viewBox="0 0 36 36" className="w-14 h-14 -rotate-90">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(17,17,17,0.08)" strokeWidth="3.5" />
              <circle cx="18" cy="18" r="15.5" fill="none" stroke={healthColor} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${(saluteScore / 100) * 97.4} 97.4`} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-black font-bold text-[13px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{saluteScore}%</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-black font-bold text-[13px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Oggi</span>
            <span className="text-slate-500 text-[11px]">{allChosen.length} {allChosen.length === 1 ? "scelta" : "scelte"}</span>
          </div>
        </div>
        <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="flex-1 rounded-2xl border-2 p-4 flex items-center gap-3">
          <div className="relative w-14 h-14 shrink-0">
            <svg viewBox="0 0 36 36" className="w-14 h-14 -rotate-90">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(17,17,17,0.08)" strokeWidth="3.5" />
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#111111" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${(weekAvgSalute / 100) * 97.4} 97.4`} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-black font-bold text-[13px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{weekAvgSalute}%</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-black font-bold text-[13px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Settimana</span>
            <span className="text-slate-500 text-[11px]">media 7 giorni</span>
          </div>
        </div>
      </div>

      {/* Grafico settimanale a barre */}
      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-4">
        <div className="text-black font-bold text-[13px] mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Andamento settimana</div>
        <div className="flex items-end justify-between gap-2 h-24">
          {week.map((w) => (
            <div key={w.giorno} className="flex-1 flex flex-col items-center gap-1.5">
              <div className="w-full flex items-end justify-center" style={{ height: "72px" }}>
                <div
                  style={{
                    height: `${Math.max(w.salute, 6)}%`,
                    backgroundColor: w.isToday ? "#111111" : "rgba(17,17,17,0.25)",
                  }}
                  className="w-5 rounded-t-md transition-all duration-500"
                />
              </div>
              <span className={`text-[10px] font-medium ${w.isToday ? "text-black font-bold" : "text-slate-400"}`}>{w.giorno}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Macro dettagliate con barre colorate */}
      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-3">
        <div className="text-black font-bold text-[13px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Macronutrienti di oggi</div>
        {macros.map((m) => (
          <div key={m.label} className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div style={{ backgroundColor: m.color }} className="w-2.5 h-2.5 rounded-full" />
                <span className="text-black text-[13px] font-medium">{m.label}</span>
              </div>
              <span className="text-black text-[13px] font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{m.value}%</span>
            </div>
            <div style={{ backgroundColor: "rgba(17,17,17,0.08)" }} className="w-full h-2.5 rounded-full overflow-hidden">
              <div style={{ backgroundColor: m.color, width: `${m.value}%` }} className="h-full rounded-full transition-all duration-500" />
            </div>
          </div>
        ))}
      </div>

      {/* Migliore/peggiore giorno */}
      <div className="flex gap-3">
        <div style={{ backgroundColor: "rgba(17,17,17,0.05)", borderColor: "rgba(17,17,17,0.2)" }} className="flex-1 rounded-2xl border-2 p-3 flex flex-col items-center gap-1">
          <span className="text-[11px] text-slate-500">Miglior giorno</span>
          <span className="text-black font-bold text-[15px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{bestDay.giorno} · {bestDay.salute}%</span>
        </div>
        <div style={{ backgroundColor: "rgba(17,17,17,0.05)", borderColor: "rgba(17,17,17,0.2)" }} className="flex-1 rounded-2xl border-2 p-3 flex flex-col items-center gap-1">
          <span className="text-[11px] text-slate-500">Da migliorare</span>
          <span className="text-black font-bold text-[15px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{worstDay.giorno} · {worstDay.salute}%</span>
        </div>
      </div>

      {/* Consigli concreti */}
      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-2.5">
        <div className="text-black font-bold text-[13px] mb-0.5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Consigli per te</div>
        {advices.map((a, i) => (
          <div key={i} className="flex items-start gap-2">
            <Compass size={14} color="#111111" className="shrink-0 mt-0.5" />
            <span className="text-black text-[12.5px] leading-snug">{a}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function getDentiSlotInfo() {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  // fasce: mattina ~7:35, pomeriggio 16:00 (sollecito 17:00, 18:00), sera 23:00
  return [
    { key: "mattina", label: "Mattina", time: "~7:35", icon: Sunrise, dueHour: 7.58 },
    { key: "pomeriggio", label: "Pomeriggio", time: "16:00", icon: Sunrise, dueHour: 16 },
    { key: "sera", label: "Sera", time: "23:00", icon: Moon, dueHour: 23 },
  ];
}

function SaluteIgiene({ dentiDone, onToggleDenti, unghieLastDate, onCycleUnghie, unghieState, docciaLastDate, onCycleDoccia, docciaState }) {
  const now = new Date();
  const todayKey = now.toDateString();
  const dentiSlots = getDentiSlotInfo();
  const currentHour = now.getHours() + now.getMinutes() / 60;

  const daysSince = (dateStr) => {
    if (!dateStr) return null;
    const diff = Math.floor((now - new Date(dateStr)) / (1000 * 60 * 60 * 24));
    return diff;
  };
  const unghieDays = daysSince(unghieLastDate);
  const docciaDays = daysSince(docciaLastDate);
  const unghieOverdue = unghieDays === null || unghieDays >= 5;
  const unghieDue = unghieDays !== null && unghieDays >= 4 && unghieDays < 5;
  const docciaOverdue = docciaDays === null || docciaDays >= 7;

  const cycleLabel = (state, doneLabel) => {
    if (state === 1) return { text: doneLabel, color: "#16A34A", bg: "rgba(34,197,94,0.15)" };
    if (state === 2) return { text: "Non fatto", color: "#DC2626", bg: "rgba(220,38,38,0.12)" };
    return { text: "Segna oggi", color: "#FFFFFF", bg: "#111111" };
  };

  return (
    <div className="px-4 py-4 flex flex-col gap-3">
      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-3">
        <div className="text-black font-bold text-[14px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Lavare i denti</div>
        {dentiSlots.map((slot) => {
          const key = `${todayKey}-${slot.key}`;
          const isDone = dentiDone[key];
          const isLate = !isDone && currentHour > slot.dueHour + (slot.key === "pomeriggio" ? 2 : 0);
          const Icon = slot.icon;
          return (
            <button
              key={slot.key}
              onClick={() => onToggleDenti(key)}
              style={{
                backgroundColor: isDone ? "rgba(34,197,94,0.12)" : isLate ? "rgba(220,38,38,0.08)" : "rgba(255,255,255,0.7)",
                borderColor: isDone ? "rgba(34,197,94,0.6)" : isLate ? "rgba(220,38,38,0.4)" : "rgba(17,17,17,0.2)",
              }}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border-2 text-left active:scale-[0.98] transition-all duration-150"
            >
              <div
                style={{ backgroundColor: isDone ? "#22C55E" : "transparent", borderColor: isDone ? "#22C55E" : "rgba(17,17,17,0.35)" }}
                className="w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0"
              >
                {isDone && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
              </div>
              <Icon size={15} color="#111111" className="shrink-0" />
              <div className="flex flex-col flex-1">
                <span className={`text-[13px] font-semibold ${isDone ? "text-green-700" : "text-black"}`}>{slot.label}</span>
                <span className="text-slate-500 text-[11px]">{slot.time}</span>
              </div>
              {isLate && !isDone && <span className="text-[10px] font-bold text-red-600">In ritardo</span>}
            </button>
          );
        })}
      </div>

      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-black font-bold text-[14px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Tagliare le unghie</span>
            <span className="text-slate-500 text-[11px]">
              {unghieDays === null ? "Mai segnato" : `${unghieDays} ${unghieDays === 1 ? "giorno" : "giorni"} fa`}
            </span>
          </div>
          {(unghieOverdue || unghieDue) && unghieState !== 1 && (
            <span style={{ color: unghieOverdue ? "#DC2626" : "#CA8A04" }} className="text-[11px] font-bold">
              {unghieOverdue ? "Da fare" : "Presto"}
            </span>
          )}
        </div>
        <button
          onClick={onCycleUnghie}
          style={{ backgroundColor: cycleLabel(unghieState, "Fatto oggi").bg, fontFamily: "'Space Grotesk', sans-serif" }}
          className="h-10 rounded-xl font-semibold text-[13px] active:scale-95 transition-all duration-150 flex items-center justify-center gap-1.5"
        >
          {unghieState === 1 && <Check size={14} color="#16A34A" strokeWidth={3} />}
          {unghieState === 2 && <X size={14} color="#DC2626" strokeWidth={3} />}
          <span style={{ color: cycleLabel(unghieState, "Fatto oggi").color }}>{cycleLabel(unghieState, "Fatto oggi").text}</span>
        </button>
      </div>

      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-black font-bold text-[14px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Doccia</span>
            <span className="text-slate-500 text-[11px]">
              {docciaDays === null ? "Mai segnata" : `${docciaDays} ${docciaDays === 1 ? "giorno" : "giorni"} fa`}
            </span>
          </div>
          {docciaOverdue && docciaState !== 1 && <span style={{ color: "#DC2626" }} className="text-[11px] font-bold">Da fare</span>}
        </div>
        <button
          onClick={onCycleDoccia}
          style={{ backgroundColor: cycleLabel(docciaState, "Fatta oggi").bg, fontFamily: "'Space Grotesk', sans-serif" }}
          className="h-10 rounded-xl font-semibold text-[13px] active:scale-95 transition-all duration-150 flex items-center justify-center gap-1.5"
        >
          {docciaState === 1 && <Check size={14} color="#16A34A" strokeWidth={3} />}
          {docciaState === 2 && <X size={14} color="#DC2626" strokeWidth={3} />}
          <span style={{ color: cycleLabel(docciaState, "Fatta oggi").color }}>{cycleLabel(docciaState, "Fatta oggi").text}</span>
        </button>
      </div>
    </div>
  );
}

function SaluteChoice({ onChoose, pastiSelections, dentiDone }) {
  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const dentiSlots = getDentiSlotInfo();
  const todayKey = now.toDateString();
  const dentiLate = dentiSlots.some((slot) => {
    const key = `${todayKey}-${slot.key}`;
    return !dentiDone?.[key] && currentHour > slot.dueHour + 1;
  });

  return (
    <div className="flex flex-col gap-3 px-6 pt-6">
      <div className="text-black font-bold text-base text-center mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        Cosa vuoi fare?
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        <button
          onClick={() => onChoose("chat")}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.4)" }}
          className="h-24 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150"
        >
          <Send size={20} color="#111111" />
          <span style={{ color: "#000000", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[12.5px]">Chat</span>
        </button>
        <button
          onClick={() => onChoose("pasti")}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.4)" }}
          className="h-24 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150"
        >
          <Apple size={20} color="#111111" />
          <span style={{ color: "#111111", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[12.5px] text-center leading-tight">Cosa hai mangiato</span>
        </button>
        <button
          onClick={() => onChoose("igiene")}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.4)" }}
          className="relative h-24 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150 overflow-visible"
        >
          {dentiLate && (
            <div
              style={{ background: "linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)", boxShadow: "0 2px 5px rgba(22,163,74,0.4)" }}
              className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center rotate-45 z-10"
            >
              <Bell size={11} color="#FFFFFF" strokeWidth={2.5} className="-rotate-45" />
            </div>
          )}
          <Sparkles size={20} color="#111111" />
          <span style={{ color: "#111111", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[12.5px]">Igiene</span>
        </button>
      </div>
      <SaluteNutritionSummary selections={pastiSelections} />
    </div>
  );
}

const PASTI_SLOT = [
  { key: "colazione", label: "Colazione", icon: Sunrise, menu: FOOD_COLAZIONE },
  { key: "pranzo", label: "Pranzo", icon: Utensils, menu: FOOD_PRANZO_CENA },
  { key: "cena", label: "Cena", icon: Moon, menu: FOOD_PRANZO_CENA },
  { key: "merendaScuola", label: "Merenda scuola", icon: Cookie, menu: FOOD_MERENDA_SCUOLA },
  { key: "snackDopoScuola", label: "Snack dopo scuola", icon: Cookie, menu: FOOD_SNACK },
  { key: "snack1Casa", label: "Snack 1 casa", icon: Cookie, menu: FOOD_SNACK },
  { key: "snack2Casa", label: "Snack 2 casa", icon: Cookie, menu: FOOD_SNACK },
  { key: "snack3Casa", label: "Snack 3 casa", icon: Cookie, menu: FOOD_SNACK },
  { key: "snack4Casa", label: "Snack 4 casa", icon: Cookie, menu: FOOD_SNACK },
  { key: "snackUscita1", label: "Snack quando esci (1)", icon: Cookie, menu: FOOD_SNACK },
  { key: "snackUscita2", label: "Snack quando esci (2)", icon: Cookie, menu: FOOD_SNACK },
];

function CandyCheck({ value, onSet }) {
  const options = [
    { key: "no", label: "No" },
    { key: "poche", label: "Poche" },
    { key: "pacco", label: "Un pacco" },
    { key: "tanto", label: "+" },
  ];
  return (
    <div style={{ borderColor: "rgba(17,17,17,0.25)", background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <Cookie size={18} color="#111111" />
        <span className="text-black font-semibold text-[14px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Hai mangiato caramelle?</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {options.map((o) => {
          const isSelected = value === o.key;
          return (
            <button
              key={o.key}
              onClick={() => onSet(o.key)}
              style={{
                backgroundColor: isSelected ? "rgba(34,197,94,0.18)" : "rgba(255,255,255,0.7)",
                borderColor: isSelected ? "rgba(34,197,94,0.75)" : "rgba(17,17,17,0.25)",
              }}
              className="h-11 rounded-xl border-2 flex items-center justify-center active:scale-95 transition-all duration-150"
            >
              <span style={{ color: isSelected ? "#16A34A" : "#111111", lineHeight: 1 }} className="text-[13px] font-semibold flex items-center justify-center h-full">{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function YesNoCheck({ label, icon: Icon, value, onSet }) {
  return (
    <div style={{ borderColor: "rgba(17,17,17,0.25)", background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)" }} className="rounded-2xl border-2 p-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <Icon size={18} color="#111111" />
        <span className="text-black font-semibold text-[14px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{label}</span>
      </div>
      <div className="flex gap-2">
        {["Sì", "No"].map((opt) => {
          const isSelected = value === opt;
          return (
            <button
              key={opt}
              onClick={() => onSet(opt)}
              style={{
                backgroundColor: isSelected ? "rgba(17,17,17,0.9)" : "rgba(255,255,255,0.7)",
                borderColor: isSelected ? "rgba(17,17,17,0.9)" : "rgba(17,17,17,0.25)",
              }}
              className="w-14 h-9 rounded-xl border-2 flex items-center justify-center active:scale-95 transition-all duration-150"
            >
              <span style={{ color: isSelected ? "#FFFFFF" : "#111111", lineHeight: 1 }} className="text-[12.5px] font-semibold">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SalutePasti({ selections, onToggle, candyValue, onCandySet, mcdValue, onMcdSet, sushiValue, onSushiSet }) {
  const [openSlot, setOpenSlot] = useState(null);

  return (
    <div className="px-4 py-4 flex flex-col gap-2.5 pb-24">
      {PASTI_SLOT.map((slot) => {
        const Icon = slot.icon;
        const chosen = selections[slot.key] || [];
        const isOpen = openSlot === slot.key;
        return (
          <div key={slot.key} style={{ borderColor: "rgba(17,17,17,0.25)", background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)" }} className="rounded-2xl border-2 overflow-hidden">
            <button
              onClick={() => setOpenSlot(isOpen ? null : slot.key)}
              style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.2) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)" }}
              className="w-full flex items-center gap-3 px-4 py-3 active:scale-[0.99] transition-all duration-150"
            >
              <Icon size={18} color="#111111" />
              <div className="flex flex-col items-start flex-1">
                <span className="text-black font-semibold text-[14px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{slot.label}</span>
                <span className="text-slate-500 text-[12px]">{chosen.length ? chosen.join(", ") : "Non ancora segnato"}</span>
              </div>
            </button>
            {isOpen && (
              <div style={{ backgroundColor: "rgba(255,255,255,0.85)", borderColor: "rgba(17,17,17,0.15)" }} className="border-t-2 p-3">
                <div className="grid grid-cols-3 gap-2">
                  {slot.menu.map((item) => {
                    const FIcon = item.icon;
                    const isSelected = chosen.includes(item.label);
                    return (
                      <button
                        key={item.label}
                        onClick={() => onToggle(slot.key, item.label)}
                        style={{
                          backgroundColor: isSelected ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.92)",
                          borderColor: isSelected ? "rgba(34,197,94,0.7)" : "rgba(17,17,17,0.25)",
                        }}
                        className="h-16 relative flex flex-col items-center justify-center gap-1 rounded-xl border-2 active:scale-95 transition-all duration-200"
                      >
                        {isSelected && (
                          <div
                            style={{ backgroundColor: "#22C55E" }}
                            className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center animate-in zoom-in-50 duration-200"
                          >
                            <Check size={10} color="#FFFFFF" strokeWidth={3} />
                          </div>
                        )}
                        <FIcon size={16} color={isSelected ? "#16A34A" : "#111111"} />
                        <span style={{ color: isSelected ? "#16A34A" : "#111111" }} className="text-[10px] font-medium text-center leading-tight">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
      <YesNoCheck label="McDonald's" icon={ArchesIcon} value={mcdValue} onSet={onMcdSet} />
      <YesNoCheck label="Sushi" icon={Fish} value={sushiValue} onSet={onSushiSet} />
      <CandyCheck value={candyValue} onSet={onCandySet} />
    </div>
  );
}

const STUDIO_TASKS_DEMO = [
  { materia: "Matematica", compito: "Esercizi pag. 42", tempo: "30 min" },
  { materia: "Italiano", compito: "Riassunto capitolo 3", tempo: "25 min" },
  { materia: "Inglese", compito: "Vocabolario unità 5", tempo: "15 min" },
];

function StudioTable({ done, onToggle }) {
  return (
    <div className="mb-3 mt-2 flex flex-col gap-2">
      <div className="text-xs font-semibold text-slate-400 mb-1 ml-1 tracking-wide">COMPITI DI OGGI</div>
      {STUDIO_TASKS_DEMO.map((t, i) => {
        const isDone = done[i];
        return (
          <button
            key={i}
            onClick={() => onToggle(i)}
            style={{
              backgroundColor: isDone ? "rgba(34,197,94,0.12)" : "rgba(255,255,255,0.9)",
              borderColor: isDone ? "rgba(34,197,94,0.6)" : "rgba(17,17,17,0.25)",
            }}
            className="rounded-2xl border-2 px-4 py-3 flex items-center gap-3 text-left active:scale-[0.98] transition-all duration-150"
          >
            <div
              style={{ backgroundColor: isDone ? "#22C55E" : "transparent", borderColor: isDone ? "#22C55E" : "rgba(17,17,17,0.35)" }}
              className="w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0"
            >
              {isDone && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className={`font-semibold text-[14px] ${isDone ? "text-green-700 line-through" : "text-black"}`} style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{t.materia}</span>
              <span className="text-slate-500 text-[12px] truncate">{t.compito}</span>
            </div>
            <span className="text-slate-500 text-[12px] font-medium shrink-0">{t.tempo}</span>
          </button>
        );
      })}
    </div>
  );
}

function StudioUploadPhoto({ onPhotoReady }) {
  const [preview, setPreview] = useState(null);
  const fileRef = useState(() => ({ current: null }))[0];

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
  }

  return (
    <div className="flex flex-col items-center justify-center gap-5 px-6 py-10">
      <BookOpen size={40} color="#111111" />
      <div className="text-black font-bold text-xl text-center" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        Fai una foto ai compiti
      </div>
      <div className="text-slate-500 text-sm text-center max-w-xs">
        Scatta o carica una foto del diario/quaderno con i compiti di oggi.
      </div>

      {preview ? (
        <div style={{ borderColor: "rgba(17,17,17,0.3)" }} className="w-full max-w-xs rounded-2xl border-2 overflow-hidden">
          <img src={preview} alt="Compiti" className="w-full h-48 object-cover" />
        </div>
      ) : (
        <label
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.3)" }}
          className="w-full max-w-xs h-40 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer"
        >
          <Plus size={24} color="#111111" />
          <span className="text-black font-medium text-[14px]">Scegli una foto</span>
          <input ref={(el) => { fileRef.current = el; }} type="file" accept="image/*" capture="environment" onChange={handleFile} className="hidden" />
        </label>
      )}

      {preview && (
        <div className="flex gap-2 w-full max-w-xs">
          <label
            style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.3)" }}
            className="flex-1 h-12 rounded-xl border-2 flex items-center justify-center text-black font-semibold text-[14px] cursor-pointer active:scale-95 transition-all duration-150"
          >
            Cambia foto
            <input type="file" accept="image/*" capture="environment" onChange={handleFile} className="hidden" />
          </label>
          <button
            onClick={() => onPhotoReady(preview)}
            style={{ backgroundColor: "#111111", fontFamily: "'Space Grotesk', sans-serif" }}
            className="flex-1 h-12 rounded-xl text-white font-semibold text-[14px] active:scale-95 transition-all duration-150"
          >
            Continua
          </button>
        </div>
      )}
    </div>
  );
}

function StudioLoad({ onLoad }) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 px-6 py-10">
      <BookOpen size={40} color="#111111" />
      <div className="text-black font-bold text-xl text-center" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        Carica i tuoi compiti
      </div>
      <div className="text-slate-500 text-sm text-center max-w-xs">
        Prima di iniziare, dimmi cosa hai da studiare oggi: materie e cosa devi fare per ognuna.
      </div>
      <button
        onClick={onLoad}
        style={{ backgroundColor: "#111111", fontFamily: "'Space Grotesk', sans-serif" }}
        className="w-full max-w-xs h-14 rounded-2xl text-white font-bold text-[16px] shadow-lg active:scale-95 transition-all duration-150 flex items-center justify-center gap-2"
      >
        <Plus size={18} color="#FFFFFF" />
        Carica compiti
      </button>
    </div>
  );
}

function TikTokIcon({ size = 20, color = "#111111" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 3c0 2.5 1.8 4.5 4.2 4.9V11c-1.5 0-2.9-.5-4.2-1.3v6.6a5.7 5.7 0 1 1-5.7-5.7c.3 0 .6 0 .9.1v3.1a2.6 2.6 0 1 0 1.8 2.5V3h3z" />
    </svg>
  );
}

function ArchesIcon({ size = 20, color = "#111111" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 20V9c0-2.2 1.3-4 3-4s3 1.8 3 4v11" />
      <path d="M13 20V9c0-2.2 1.3-4 3-4s3 1.8 3 4v11" />
    </svg>
  );
}

function BackButton({ onBack }) {
  return (
    <button
      onClick={onBack}
      style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.3)" }}
      className="mx-4 mt-3 mb-1 h-10 px-4 rounded-full border-2 flex items-center gap-2 active:scale-95 transition-all duration-150 self-start"
    >
      <ChevronLeft size={16} color="#111111" />
      <span className="text-black font-semibold text-[13px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Indietro</span>
    </button>
  );
}

function DiamondBadge({ count }) {
  if (!count || count <= 0) return null;
  return (
    <div
      style={{ background: "linear-gradient(135deg, #E8E8EC 0%, #B8BAC2 50%, #9A9CA6 100%)", boxShadow: "0 2px 4px rgba(0,0,0,0.25)" }}
      className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center rotate-45 z-10"
    >
      <span style={{ color: "#1A1A1A" }} className="-rotate-45 text-[11px] font-bold">
        {count > 9 ? "9+" : count}
      </span>
    </div>
  );
}

function HomeDashboard({ badges, onOpenModule }) {
  return (
    <div className="grid grid-cols-4 gap-x-2.5 gap-y-5 px-1 pt-4 mb-4">
      {MODULES.filter((m) => m.id !== "home" && m.id !== "recap").map((m) => {
        const Icon = MODULE_ICON[m.id];
        const count = badges[m.id] || 0;
        return (
          <button
            key={m.id}
            onClick={() => onOpenModule(m.id)}
            style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(0,0,0,0.25)" }}
            className="relative h-16 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 active:scale-95 transition-all duration-150 shadow-sm overflow-visible"
          >
            <DiamondBadge count={count} />
            <Icon size={18} color="#111111" />
            <span className="text-[9px] font-medium text-black text-center leading-tight px-0.5">{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Come va stamattina, da 0 a 10?";
  if (h < 18) return "Come va questo pomeriggio, da 0 a 10?";
  return "Come va stasera, da 0 a 10?";
}

function getAdvice(mood, badges, onGo) {
  if (mood === null) return null;
  // trovo il modulo con più cose da fare
  const entries = Object.entries(badges).filter(([k]) => k !== "recap");
  entries.sort((a, b) => b[1] - a[1]);
  const [topModule, topCount] = entries[0] || [null, 0];
  const moduleLabel = MODULES.find((m) => m.id === topModule)?.label || "";

  let text;
  if (mood <= 3) {
    text = `Vedo che è un voto basso. Potrebbe aiutarti dare un'occhiata a ${moduleLabel} — è la sezione con più cose in sospeso (${topCount}), a volte sistemare quello schiarisce la giornata.`;
  } else if (mood <= 6) {
    text = `Giornata nella media. Ti consiglio di controllare ${moduleLabel}: hai ${topCount} cose lì da un po', vale la pena dargli un occhio.`;
  } else {
    text = `Bene così! Se vuoi mantenere il ritmo, dai un'occhiata a ${moduleLabel} quando hai un minuto.`;
  }
  return { text, topModule, moduleLabel };
}

function CheckinCountdown() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const target = new Date(now);
  target.setHours(22, 30, 0, 0);
  let diffMs = target - now;
  const isPast = diffMs < 0;
  if (isPast) diffMs += 24 * 60 * 60 * 1000;

  const h = Math.floor(diffMs / (1000 * 60 * 60));
  const m = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const s = Math.floor((diffMs % (1000 * 60)) / 1000);

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "24px", paddingLeft: "24px", paddingRight: "24px" }}>
      <span style={{ display: "inline-block", animation: "sleepBob 2.4s ease-in-out infinite" }}>
        <Moon size={48} color="#111111" strokeWidth={1.5} />
      </span>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
        <span style={{ color: "#111111", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "16px", textAlign: "center" }}>
          {isPast ? "Recap serale disponibile" : "Mancano al recap serale"}
        </span>
        {!isPast && (
          <span style={{ color: "#111111", fontFamily: "'Space Grotesk', sans-serif", fontVariantNumeric: "tabular-nums", fontWeight: 700, fontSize: "56px", letterSpacing: "-0.02em" }}>
            {String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
          </span>
        )}
        <span style={{ color: "#64748b", fontSize: "13px", marginTop: "4px" }}>alle 22:30</span>
      </div>
      <style>{`
        @keyframes sleepBob {
          0%, 100% { transform: translateY(0px) rotate(-3deg); }
          50% { transform: translateY(-6px) rotate(3deg); }
        }
      `}</style>
    </div>
  );
}

function StartChatButton({ onStart, badges, onGoModule }) {
  const [selectedMood, setSelectedMood] = useState(null);
  const [recording, setRecording] = useState(false);
  const advice = getAdvice(selectedMood, badges);

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-6">
      <button
        onClick={onStart}
        style={{ backgroundColor: "#111111", fontFamily: "'Space Grotesk', sans-serif" }}
        className="h-14 px-7 rounded-full text-white font-bold text-[16px] shadow-lg active:scale-95 transition-all duration-150 flex items-center gap-2.5"
      >
        <Send size={18} color="#FFFFFF" />
        Inizia chat
      </button>

      <div className="w-full px-2">
        <div className="text-black font-semibold text-[14px] text-center mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          {getGreeting()}
        </div>
        <div className="grid grid-cols-5 gap-2 mb-2">
          {Array.from({ length: 10 }).map((_, n) => {
            const isSelected = selectedMood === n;
            return (
              <button
                key={n}
                onClick={() => setSelectedMood(n)}
                style={{
                  backgroundColor: isSelected ? "rgba(34,197,94,0.18)" : "rgba(255,255,255,0.9)",
                  borderColor: isSelected ? "rgba(34,197,94,0.8)" : "rgba(0,0,0,0.25)",
                  color: isSelected ? "#16A34A" : "#111111",
                }}
                className="h-11 rounded-xl border-2 font-bold text-[14px] active:scale-90 transition-all duration-200"
              >
                {n}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedMood(10)}
            style={{
              backgroundColor: selectedMood === 10 ? "rgba(34,197,94,0.18)" : "rgba(255,255,255,0.9)",
              borderColor: selectedMood === 10 ? "rgba(34,197,94,0.8)" : "rgba(0,0,0,0.25)",
              color: selectedMood === 10 ? "#16A34A" : "#111111",
            }}
            className="flex-1 h-11 rounded-xl border-2 font-bold text-[14px] active:scale-90 transition-all duration-200"
          >
            10
          </button>
          <button
            onClick={() => setRecording((r) => !r)}
            style={{
              backgroundColor: recording ? "rgba(239,68,68,0.15)" : "rgba(255,255,255,0.9)",
              borderColor: recording ? "rgba(239,68,68,0.6)" : "rgba(0,0,0,0.25)",
            }}
            className="flex-1 h-11 rounded-xl border-2 flex items-center justify-center gap-2 active:scale-90 transition-all duration-200"
          >
            <Mic size={16} color={recording ? "#DC2626" : "#111111"} />
            <span style={{ color: recording ? "#DC2626" : "#111111" }} className="text-[13px] font-semibold">
              {recording ? "Sto ascoltando…" : "Rispondi a voce"}
            </span>
          </button>
        </div>
      </div>

      {advice && (
        <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.25)" }} className="w-full mx-2 rounded-2xl border-2 p-4 flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-start gap-2.5">
            <Compass size={18} color="#111111" className="shrink-0 mt-0.5" />
            <span className="text-black text-[13px] leading-snug">{advice.text}</span>
          </div>
          <button
            onClick={() => onGoModule(advice.topModule)}
            style={{ backgroundColor: "#111111", fontFamily: "'Space Grotesk', sans-serif" }}
            className="h-10 rounded-xl text-white font-semibold text-[13px] active:scale-95 transition-all duration-150 flex items-center justify-center gap-2"
          >
            Vai a {advice.moduleLabel}
          </button>
        </div>
      )}
    </div>
  );
}

function ValoriChoice({ onChoose, dayStatus }) {
  const todayKey = new Date().toDateString();
  const todayState = dayStatus[todayKey] || 0;
  const needsResponse = todayState === 0;

  let streak = 0;
  let cursor = new Date();
  while (true) {
    const key = cursor.toDateString();
    const state = dayStatus[key] || 0;
    if (state === 1) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }
  const flameActive = streak > 0;

  const items = [
    { key: "regole", label: "Regole", icon: ClipboardCheck },
    { key: "analizza", label: "Analizza situazione", icon: Compass },
    { key: "psicologo", label: "Psicologo", icon: Send },
    { key: "streak", label: "Streak", icon: BarChart3 },
  ];
  return (
    <div className="flex flex-col gap-3 px-6 pt-6">
      <div className="text-black font-bold text-base text-center mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        Cosa vuoi fare?
      </div>
      <div className="grid grid-cols-2 gap-3">
        {items.map((it) => {
          const Icon = it.icon;
          const isStreak = it.key === "streak";
          return (
            <button
              key={it.key}
              onClick={() => onChoose(it.key)}
              style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.4)" }}
              className="relative h-24 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150 overflow-visible"
            >
              {isStreak && needsResponse && (
                <div
                  style={{ background: "linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)", boxShadow: "0 2px 6px rgba(22,163,74,0.4)" }}
                  className="absolute -top-2 -left-2 w-6 h-6 flex items-center justify-center rotate-45 z-10"
                >
                  <Bell size={11} color="#FFFFFF" strokeWidth={2.5} className="-rotate-45" />
                </div>
              )}
              {isStreak && (
                <div
                  style={{
                    background: flameActive ? "linear-gradient(135deg, #FFB067 0%, #FF7A28 100%)" : "linear-gradient(135deg, #E8E8EC 0%, #B8BAC2 100%)",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
                  }}
                  className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center rotate-45 z-10"
                >
                  <span style={{ filter: flameActive ? "none" : "grayscale(1)" }} className="-rotate-45 text-[10px]">🔥</span>
                  {streak > 0 && (
                    <span className="-rotate-45 text-[9px] font-bold text-white absolute -bottom-1 -right-1 bg-black rounded-full w-3.5 h-3.5 flex items-center justify-center">
                      {streak > 9 ? "9+" : streak}
                    </span>
                  )}
                </div>
              )}
              <Icon size={22} color="#111111" />
              <span style={{ color: "#111111", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[14px]">{it.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const VALORI_RULES = [
  "Parla quando conta, non riempire ogni silenzio.",
  "Spiega le tue scelte, non giustificarti in continuazione.",
  "Gestisci le emozioni, non sopprimerle.",
  "Rispetta i tuoi limiti e falli rispettare, con calma.",
  "Mantieni la parola data.",
  "Sii coerente nei valori, flessibile nel resto.",
  "Sai dire no, senza sensi di colpa.",
  "Sicurezza in quello che fai, non recitata.",
  "Diventa bravo in quello che fai: è la vera base del rispetto.",
  "Ascolta prima di parlare.",
];

function ValoriRegole() {
  return (
    <div className="px-4 py-4 flex flex-col gap-2.5">
      <div className="text-black font-bold text-[14px] mb-1 px-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Le tue regole</div>
      {VALORI_RULES.map((r, i) => (
        <div
          key={i}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }}
          className="rounded-2xl border-2 px-4 py-3 flex items-start gap-3"
        >
          <span style={{ backgroundColor: "#111111", fontFamily: "'Space Grotesk', sans-serif" }} className="text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
          <span className="text-black text-[13.5px] leading-snug">{r}</span>
        </div>
      ))}
    </div>
  );
}

function ValoriAnalizza({ onSendPhoto, onSendVoice, onSendChat }) {
  const [preview, setPreview] = useState(null);

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="flex flex-col items-center justify-center gap-5 px-6 py-8">
      <Compass size={36} color="#111111" />
      <div className="text-black font-bold text-lg text-center" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        Analizza la situazione
      </div>
      <div className="text-slate-500 text-sm text-center max-w-xs">
        Mandami una foto della situazione, un vocale, oppure scrivimela in chat: ti aiuto a capirla meglio.
      </div>

      {preview && (
        <div style={{ borderColor: "rgba(17,17,17,0.3)" }} className="w-full max-w-xs rounded-2xl border-2 overflow-hidden">
          <img src={preview} alt="Situazione" className="w-full h-40 object-cover" />
        </div>
      )}

      <div className="flex flex-col gap-2.5 w-full max-w-xs">
        <label
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.35)" }}
          className="h-12 rounded-2xl border-2 flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all duration-150"
        >
          <Plus size={16} color="#111111" />
          <span className="text-black font-semibold text-[14px]">{preview ? "Cambia foto" : "Carica una foto"}</span>
          <input type="file" accept="image/*" capture="environment" onChange={handleFile} className="hidden" />
        </label>
        {preview && (
          <button
            onClick={() => onSendPhoto(preview)}
            style={{ backgroundColor: "#111111", fontFamily: "'Space Grotesk', sans-serif" }}
            className="h-12 rounded-2xl text-white font-semibold text-[14px] active:scale-95 transition-all duration-150"
          >
            Invia foto
          </button>
        )}
        <button
          onClick={onSendVoice}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.35)" }}
          className="h-12 rounded-2xl border-2 flex items-center justify-center gap-2 active:scale-95 transition-all duration-150"
        >
          <Mic size={16} color="#111111" />
          <span className="text-black font-semibold text-[14px]">Registra un vocale</span>
        </button>
        <button
          onClick={onSendChat}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.35)" }}
          className="h-12 rounded-2xl border-2 flex items-center justify-center gap-2 active:scale-95 transition-all duration-150"
        >
          <Send size={16} color="#111111" />
          <span className="text-black font-semibold text-[14px]">Scrivila in chat</span>
        </button>
      </div>
    </div>
  );
}

function ValoriStreak({ dayStatus, onCycleDay }) {
  const todayKey = new Date().toDateString();
  const todayState = dayStatus[todayKey] || 0; // 0=non segnato, 1=bene, 2=male

  // Streak: conta giorni consecutivi "bene" (1) partendo da oggi a ritroso,
  // si interrompe su un giorno "male" (2) o non segnato (0)
  let streak = 0;
  let cursor = new Date();
  while (true) {
    const key = cursor.toDateString();
    const state = dayStatus[key] || 0;
    if (state === 1) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  const last7 = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toDateString();
    return { label: d.toLocaleDateString("it-IT", { weekday: "short" }).slice(0, 1).toUpperCase(), state: dayStatus[key] || 0 };
  });

  const flameActive = streak > 0;

  return (
    <div className="px-4 py-4 flex flex-col gap-4">
      <div style={{ backgroundColor: "#111111" }} className="rounded-2xl p-5 flex flex-col items-center gap-1.5">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <span
            className="relative text-[52px] leading-none"
            style={
              flameActive
                ? { animation: "flameGlow 1.8s ease-in-out infinite" }
                : { filter: "grayscale(1) opacity(0.35)" }
            }
          >
            🔥
          </span>
        </div>
        <span style={{ fontFamily: "'Space Grotesk', sans-serif" }} className="text-white font-bold text-[30px] leading-none">{streak}</span>
        <span className="text-white/70 text-[12px]">{streak === 1 ? "giorno di fila" : "giorni di fila"}</span>
      </div>

      <div className="flex justify-between gap-1.5">
        {last7.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
            <div
              style={{
                backgroundColor: d.state === 1 ? "#111111" : d.state === 2 ? "rgba(220,38,38,0.15)" : "rgba(17,17,17,0.08)",
              }}
              className="w-8 h-8 rounded-full flex items-center justify-center"
            >
              {d.state === 1 && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
              {d.state === 2 && <X size={14} color="#DC2626" strokeWidth={3} />}
            </div>
            <span className="text-[10px] text-slate-500 font-medium">{d.label}</span>
          </div>
        ))}
      </div>

      <button
        onClick={onCycleDay}
        style={{
          backgroundColor: todayState === 1 ? "rgba(34,197,94,0.15)" : todayState === 2 ? "rgba(220,38,38,0.12)" : "#111111",
          fontFamily: "'Space Grotesk', sans-serif",
        }}
        className="w-full h-12 rounded-2xl font-bold text-[15px] active:scale-95 transition-all duration-150 flex items-center justify-center gap-2"
      >
        {todayState === 1 && (
          <>
            <Check size={18} color="#16A34A" strokeWidth={3} />
            <span style={{ color: "#16A34A" }}>Oggi fatto</span>
          </>
        )}
        {todayState === 2 && (
          <>
            <X size={18} color="#DC2626" strokeWidth={3} />
            <span style={{ color: "#DC2626" }}>Streak persa oggi</span>
          </>
        )}
        {todayState === 0 && <span style={{ color: "#FFFFFF" }}>Segna oggi</span>}
      </button>

      {todayState !== 0 && (
        <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="text-black font-bold text-[13px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Recap di oggi</div>
          <div className="flex items-start gap-2">
            <Compass size={14} color="#111111" className="shrink-0 mt-0.5" />
            <span className="text-black text-[12.5px] leading-snug">
              {todayState === 2
                ? "Oggi la streak si è interrotta. Non è un fallimento definitivo: riparti da domani."
                : streak >= 7
                ? `Ottimo, ${streak} giorni di fila: la costanza sta funzionando, continua così.`
                : streak >= 3
                ? `${streak} giorni di fila, buon ritmo. Un altro giorno e consolidi l'abitudine.`
                : "Primo passo segnato. Ogni giorno che aggiungi rende il prossimo più facile."}
            </span>
          </div>
        </div>
      )}
      <style>{`
        @keyframes flameGlow {
          0%, 100% { filter: drop-shadow(0 0 4px rgba(255,159,64,0.5)) drop-shadow(0 0 8px rgba(255,120,40,0.25)); }
          50% { filter: drop-shadow(0 0 9px rgba(255,159,64,0.75)) drop-shadow(0 0 16px rgba(255,120,40,0.4)); }
        }
      `}</style>
    </div>
  );
}

function SoldiStats({ speseOggi, sfizi, abbonamenti }) {
  const totOggi = speseOggi.reduce((s, x) => s + (Number(x.importo) || 0), 0);
  const totSfizi = sfizi.reduce((s, x) => s + (Number(x.importo) || 0), 0);
  const totAbbonamenti = abbonamenti.reduce((s, x) => s + (Number(x.importo) || 0), 0);

  const totaleVariabile = totOggi + totSfizi; // spese "libere" di oggi
  const mediaGiorno = totaleVariabile; // finché teniamo solo il giorno corrente, la media coincide con oggi
  const mediaSettimana = mediaGiorno * 7;
  const totaleMensileStimato = mediaGiorno * 30 + totAbbonamenti;

  const categorie = [
    { label: "Spese oggi", value: totOggi, color: "#111111" },
    { label: "Sfizi", value: totSfizi, color: "#6B7280" },
    { label: "Abbonamenti/mese", value: totAbbonamenti, color: "#9CA3AF" },
  ];
  const maxCat = Math.max(...categorie.map((c) => c.value), 1);

  return (
    <div className="px-4 py-4 flex flex-col gap-3">
      <div className="text-black font-bold text-[14px] px-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Panoramica spese</div>

      <div className="grid grid-cols-3 gap-2.5">
        <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-3 flex flex-col items-center gap-0.5">
          <span className="text-[10px] text-slate-500">Media/giorno</span>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif" }} className="text-black font-bold text-[16px]">€{mediaGiorno.toFixed(0)}</span>
        </div>
        <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-3 flex flex-col items-center gap-0.5">
          <span className="text-[10px] text-slate-500">Stima/sett.</span>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif" }} className="text-black font-bold text-[16px]">€{mediaSettimana.toFixed(0)}</span>
        </div>
        <div style={{ backgroundColor: "#111111" }} className="rounded-2xl p-3 flex flex-col items-center gap-0.5">
          <span className="text-[10px] text-white/60">Stima/mese</span>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif" }} className="text-white font-bold text-[16px]">€{totaleMensileStimato.toFixed(0)}</span>
        </div>
      </div>

      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-3">
        <div className="text-black font-bold text-[13px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Per categoria</div>
        {categorie.map((c) => (
          <div key={c.label} className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div style={{ backgroundColor: c.color }} className="w-2.5 h-2.5 rounded-full" />
                <span className="text-black text-[13px] font-medium">{c.label}</span>
              </div>
              <span className="text-black text-[13px] font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>€{c.value.toFixed(2)}</span>
            </div>
            <div style={{ backgroundColor: "rgba(17,17,17,0.08)" }} className="w-full h-2.5 rounded-full overflow-hidden">
              <div style={{ backgroundColor: c.color, width: `${(c.value / maxCat) * 100}%` }} className="h-full rounded-full transition-all duration-500" />
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.15)" }} className="rounded-2xl border-2 p-4 text-center">
        <span className="text-slate-500 text-[12px] leading-snug">
          Le medie si basano sui dati di oggi. Continua a segnare le spese per stime più precise nel tempo.
        </span>
      </div>
    </div>
  );
}

function SoldiChoice({ onChoose, speseOggi, sfizi, abbonamenti }) {
  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const notSetYet = currentHour >= 23 && (speseOggi || []).length === 0;

  const items = [
    { key: "chat", label: "Chat", icon: Send },
    { key: "spesoOggi", label: "Speso oggi", icon: Wallet, badge: notSetYet },
    { key: "sfizi", label: "Sfizi", icon: Cookie },
    { key: "abbonamenti", label: "Abbonamenti", icon: ClipboardCheck },
  ];
  return (
    <div className="flex flex-col gap-3 px-6 pt-6">
      <div className="text-black font-bold text-base text-center mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        Cosa vuoi fare?
      </div>
      <div className="grid grid-cols-2 gap-3">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <button
              key={it.key}
              onClick={() => onChoose(it.key)}
              style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.4)" }}
              className="relative h-24 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150 overflow-visible"
            >
              {it.badge && (
                <div
                  style={{ background: "linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)", boxShadow: "0 2px 5px rgba(22,163,74,0.4)" }}
                  className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center rotate-45 z-10"
                >
                  <Bell size={11} color="#FFFFFF" strokeWidth={2.5} className="-rotate-45" />
                </div>
              )}
              <Icon size={22} color="#111111" />
              <span style={{ color: "#111111", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[14px]">{it.label}</span>
            </button>
          );
        })}
      </div>
      <SoldiStats speseOggi={speseOggi} sfizi={sfizi} abbonamenti={abbonamenti} />
    </div>
  );
}

function SoldiTracker({ items, onAdd, onRemove, title, placeholder, addLabel, suffix }) {
  const [nome, setNome] = useState("");
  const [euro, setEuro] = useState(0);
  const [cent, setCent] = useState(0);
  const totale = items.reduce((sum, s) => sum + (Number(s.importo) || 0), 0);

  return (
    <div className="px-4 py-4 flex flex-col gap-3">
      <div style={{ backgroundColor: "#111111" }} className="rounded-2xl p-4 flex flex-col items-center gap-1">
        <span className="text-white/70 text-[12px]">{title}</span>
        <span style={{ fontFamily: "'Space Grotesk', sans-serif" }} className="text-white font-bold text-[28px]">€{totale.toFixed(2)}</span>
      </div>

      {items.map((s, i) => (
        <div key={i} style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 px-4 py-3 flex items-center justify-between gap-3">
          <span className="text-black font-medium text-[14px] flex-1 truncate">{s.nome}</span>
          <span className="text-black font-bold text-[14px] shrink-0" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>€{(Number(s.importo) || 0).toFixed(2)}{suffix || ""}</span>
          <button
            onClick={() => onRemove(i)}
            style={{ backgroundColor: "rgba(220,38,38,0.1)" }}
            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 active:scale-90 transition-all duration-150"
          >
            <X size={13} color="#DC2626" strokeWidth={2.5} />
          </button>
        </div>
      ))}

      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.3)" }} className="rounded-2xl border-2 p-3 flex flex-col gap-2.5">
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          enterKeyHint="done"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", borderColor: "rgba(17,17,17,0.25)" }}
          className="w-full h-11 rounded-xl border-2 px-3 text-[15px] text-black bg-transparent outline-none placeholder:text-slate-400"
        />
        <PricePicker euro={euro} cent={cent} onEuro={setEuro} onCent={setCent} />
        <button
          onClick={() => {
            if (!nome.trim() || (euro === 0 && cent === 0)) return;
            const importo = (Number(euro) + Number(cent) / 100).toFixed(2);
            onAdd({ nome: nome.trim(), importo });
            setNome("");
            setEuro(0);
            setCent(0);
          }}
          disabled={!nome.trim()}
          style={{ backgroundColor: nome.trim() ? "#111111" : "rgba(17,17,17,0.25)", fontFamily: "'Space Grotesk', sans-serif" }}
          className="w-full h-11 rounded-xl text-white font-semibold text-[14px] active:scale-95 transition-all duration-150"
        >
          {addLabel}
        </button>
      </div>
    </div>
  );
}

function TempoStats({ values }) {
  const tiktokMin = (Number(values.tiktokH) || 0) * 60 + (Number(values.tiktokM) || 0);
  const totaleMin = (Number(values.totaleH) || 0) * 60 + (Number(values.totaleM) || 0);
  const altroMin = Math.max(totaleMin - tiktokMin, 0);

  if (totaleMin === 0 && tiktokMin === 0) {
    return (
      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="mx-2 mt-2 rounded-2xl border-2 p-6 text-center">
        <span className="text-slate-500 text-[13px]">Segna il tuo tempo su Time per vedere qui grafico e consigli.</span>
      </div>
    );
  }

  const tiktokPct = totaleMin > 0 ? Math.round((tiktokMin / totaleMin) * 100) : 0;
  const maxRef = 240; // 4 ore come riferimento visivo massimo barra
  const barTotale = Math.min((totaleMin / maxRef) * 100, 100);
  const barTiktok = Math.min((tiktokMin / maxRef) * 100, 100);

  let advice;
  if (tiktokMin >= 120) {
    advice = `Quasi ${Math.round(tiktokMin / 60)}h su TikTok stasera: prova a metterti un limite di tempo prima di aprirlo la prossima volta.`;
  } else if (tiktokPct >= 60) {
    advice = `TikTok è quasi ${tiktokPct}% del tuo tempo al telefono. Potresti bilanciare con altro nel resto della serata.`;
  } else if (totaleMin >= 240) {
    advice = "Il telefono ha occupato una bella fetta di oggi. Un momento senza schermo prima di dormire aiuta a riposare meglio.";
  } else {
    advice = "Tempo nella norma oggi. Continua a monitorarlo per capire come cambia nei prossimi giorni.";
  }

  return (
    <div className="w-full px-2 mt-2 flex flex-col gap-3 pb-2">
      <div className="grid grid-cols-2 gap-2.5">
        <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-3 flex flex-col items-center gap-0.5">
          <span className="text-[10px] text-slate-500">TikTok</span>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif" }} className="text-black font-bold text-[16px]">{Math.floor(tiktokMin / 60)}h {tiktokMin % 60}m</span>
        </div>
        <div style={{ backgroundColor: "#111111" }} className="rounded-2xl p-3 flex flex-col items-center gap-0.5">
          <span className="text-[10px] text-white/60">Telefono totale</span>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif" }} className="text-white font-bold text-[16px]">{Math.floor(totaleMin / 60)}h {totaleMin % 60}m</span>
        </div>
      </div>

      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-3">
        <div className="text-black font-bold text-[13px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Confronto</div>
        <div className="flex flex-col gap-1">
          <div className="flex justify-between items-center">
            <span className="text-black text-[13px] font-medium">Telefono totale</span>
            <span className="text-black text-[13px] font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{Math.floor(totaleMin / 60)}h {totaleMin % 60}m</span>
          </div>
          <div style={{ backgroundColor: "rgba(17,17,17,0.08)" }} className="w-full h-2.5 rounded-full overflow-hidden">
            <div style={{ backgroundColor: "#111111", width: `${barTotale}%` }} className="h-full rounded-full transition-all duration-500" />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex justify-between items-center">
            <span className="text-black text-[13px] font-medium">di cui TikTok</span>
            <span className="text-black text-[13px] font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{tiktokPct}%</span>
          </div>
          <div style={{ backgroundColor: "rgba(17,17,17,0.08)" }} className="w-full h-2.5 rounded-full overflow-hidden">
            <div style={{ backgroundColor: "#6B7280", width: `${barTiktok}%` }} className="h-full rounded-full transition-all duration-500" />
          </div>
        </div>
      </div>

      <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-2">
        <div className="text-black font-bold text-[13px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Consiglio</div>
        <div className="flex items-start gap-2">
          <Compass size={14} color="#111111" className="shrink-0 mt-0.5" />
          <span className="text-black text-[12.5px] leading-snug">{advice}</span>
        </div>
      </div>
    </div>
  );
}

function TempoChoice({ onChoose, tempoValues }) {
  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const hasTotale = (Number(tempoValues?.totaleH) || 0) > 0 || (Number(tempoValues?.totaleM) || 0) > 0;
  const notSetYet = currentHour >= 23 && !hasTotale;

  return (
    <div className="flex flex-col gap-3 px-6 pt-6">
      <div className="text-black font-bold text-base text-center mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        Cosa vuoi fare?
      </div>
      <div className="flex gap-3">
        <button
          onClick={() => onChoose("chat")}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.4)" }}
          className="flex-1 h-28 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150"
        >
          <Send size={24} color="#111111" />
          <span style={{ color: "#000000", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[15px]">Chat</span>
        </button>
        <button
          onClick={() => onChoose("time")}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.4)" }}
          className="relative flex-1 h-28 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150 overflow-visible"
        >
          {notSetYet && (
            <div
              style={{ background: "linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)", boxShadow: "0 2px 5px rgba(22,163,74,0.4)" }}
              className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center rotate-45 z-10"
            >
              <Bell size={11} color="#FFFFFF" strokeWidth={2.5} className="-rotate-45" />
            </div>
          )}
          <Clock size={24} color="#111111" />
          <span style={{ color: "#111111", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[15px]">Time</span>
        </button>
      </div>
      <TempoStats values={tempoValues} />
    </div>
  );
}

function PricePicker({ euro, cent, onEuro, onCent }) {
  return (
    <div style={{ backgroundColor: "rgba(255,255,255,0.6)", borderColor: "rgba(17,17,17,0.2)" }} className="rounded-xl border-2 p-2 flex items-center justify-center gap-1">
      <span className="text-black font-bold text-[18px] mr-1">€</span>
      <WheelPicker value={Number(euro) || 0} onChange={onEuro} max={200} label="euro" />
      <span className="text-black font-bold text-[20px] mt-4">,</span>
      <WheelPicker value={Number(cent) || 0} onChange={onCent} max={99} label="cent" />
    </div>
  );
}

function WheelPicker({ value, onChange, max, label }) {
  const itemH = 40;
  const items = Array.from({ length: max + 1 }, (_, i) => i);
  const scrollRef = useState(() => ({ current: null }))[0];

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-slate-500 text-[11px]">{label}</span>
      <div className="relative" style={{ height: `${itemH * 3}px` }}>
        <div
          style={{ backgroundColor: "rgba(17,17,17,0.06)", height: `${itemH}px`, top: `${itemH}px` }}
          className="absolute left-0 right-0 rounded-lg pointer-events-none z-0"
        />
        <div
          ref={(el) => { scrollRef.current = el; }}
          onScroll={(e) => {
            const idx = Math.round(e.target.scrollTop / itemH);
            const clamped = Math.max(0, Math.min(max, idx));
            if (clamped !== value) onChange(clamped);
          }}
          style={{ height: `${itemH * 3}px`, scrollSnapType: "y mandatory" }}
          className="w-16 overflow-y-scroll relative no-scrollbar z-10"
        >
          <div style={{ height: `${itemH}px` }} />
          {items.map((n) => (
            <div
              key={n}
              style={{ height: `${itemH}px`, scrollSnapAlign: "start" }}
              className="flex items-center justify-center"
            >
              <span
                style={{ color: n === value ? "#111111" : "rgba(17,17,17,0.3)", fontFamily: "'Space Grotesk', sans-serif" }}
                className={`text-[20px] font-bold leading-none transition-all duration-150 ${n === value ? "scale-110" : "scale-90"}`}
              >
                {String(n).padStart(2, "0")}
              </span>
            </div>
          ))}
          <div style={{ height: `${itemH}px` }} />
        </div>
      </div>
    </div>
  );
}

function TimeInputCard({ icon: Icon, iconCustom, label, hours, minutes, onHours, onMinutes }) {
  return (
    <div style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.25)" }} className="rounded-2xl border-2 p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        {iconCustom ? iconCustom : <Icon size={18} color="#111111" />}
        <span className="text-black font-semibold text-[14px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{label}</span>
      </div>
      <div className="flex items-center justify-center gap-2">
        <WheelPicker value={Number(hours) || 0} onChange={(v) => onHours(v)} max={12} label="ore" />
        <span className="text-black font-bold text-[20px] mt-4">:</span>
        <WheelPicker value={Number(minutes) || 0} onChange={(v) => onMinutes(v)} max={59} label="min" />
      </div>
    </div>
  );
}

function TempoTime({ values, onChange, onSave }) {
  return (
    <div className="px-4 py-4 flex flex-col gap-3">
      <TimeInputCard
        iconCustom={<TikTokIcon size={18} color="#111111" />}
        label="TikTok stasera"
        hours={values.tiktokH}
        minutes={values.tiktokM}
        onHours={(v) => onChange("tiktokH", v)}
        onMinutes={(v) => onChange("tiktokM", v)}
      />
      <TimeInputCard
        icon={Smartphone}
        label="Telefono totale oggi"
        hours={values.totaleH}
        minutes={values.totaleM}
        onHours={(v) => onChange("totaleH", v)}
        onMinutes={(v) => onChange("totaleM", v)}
      />
      <button
        onClick={onSave}
        style={{ backgroundColor: "#111111", fontFamily: "'Space Grotesk', sans-serif" }}
        className="w-full h-12 rounded-2xl text-white font-bold text-[15px] shadow-lg active:scale-95 transition-all duration-150 mt-1"
      >
        Salva
      </button>
    </div>
  );
}

function getDayCompletionColor(dateObj, fisicoDone) {
  const dow = dateObj.getDay(); // 0=domenica, 6=sabato
  const isWeekend = dow === 0 || dow === 6;
  if (isWeekend) return { bg: "rgba(168,85,247,0.18)", border: "rgba(168,85,247,0.6)", text: "#9333EA" };

  const dateKey = dateObj.toDateString();
  const totalExercises = 4; // 2 mattina + 2 sera nel piano attuale
  let doneCount = 0;
  Object.keys(fisicoDone).forEach((key) => {
    if (key.startsWith(dateKey) && fisicoDone[key]) doneCount++;
  });

  if (doneCount === 0) return { bg: "rgba(220,38,38,0.14)", border: "rgba(220,38,38,0.55)", text: "#DC2626" };
  if (doneCount >= totalExercises) return { bg: "rgba(34,197,94,0.2)", border: "rgba(34,197,94,0.75)", text: "#16A34A" };
  // incompleto: più esercizi fatti = giallo più chiaro, meno fatti = giallo più scuro/intenso
  const ratio = doneCount / totalExercises; // 0.25, 0.5, 0.75
  const alpha = 0.35 - ratio * 0.18; // più ratio alto, più chiaro (alpha minore)
  return { bg: `rgba(234,179,8,${alpha + 0.1})`, border: `rgba(234,179,8,${0.5 + ratio * 0.3})`, text: "#CA8A04" };
}

function WorkoutCalendar({ fisicoDone }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // lunedì=0
  const monthName = now.toLocaleDateString("it-IT", { month: "long" });
  const todayDate = now.getDate();

  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="w-full mt-2">
      <div className="text-black font-bold text-[14px] text-center mb-3 capitalize" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        {monthName} {year}
      </div>
      <div className="grid grid-cols-7 gap-1.5 mb-1.5">
        {["L", "M", "M", "G", "V", "S", "D"].map((d, i) => (
          <div key={i} className="text-center text-[10px] font-semibold text-slate-400">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />;
          const dateObj = new Date(year, month, d);
          const isFuture = dateObj > now && d !== todayDate;
          const isToday = d === todayDate;
          const colors = getDayCompletionColor(dateObj, fisicoDone);
          return (
            <div
              key={i}
              style={{
                backgroundColor: isFuture ? "rgba(255,255,255,0.9)" : colors.bg,
                borderColor: isFuture ? (isToday ? "rgba(17,17,17,0.6)" : "rgba(17,17,17,0.2)") : colors.border,
              }}
              className="aspect-square rounded-lg border-2 flex items-center justify-center"
            >
              <span style={{ color: isFuture ? "#111111" : colors.text }} className="text-[12px] font-semibold">{d}</span>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-3 mt-3 flex-wrap">
        {[
          { color: "#16A34A", label: "Completo" },
          { color: "#CA8A04", label: "Parziale" },
          { color: "#DC2626", label: "Zero" },
          { color: "#9333EA", label: "Weekend" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div style={{ backgroundColor: l.color }} className="w-2.5 h-2.5 rounded-full" />
            <span className="text-[10px] text-slate-500">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FisicoChoice({ onChoose, fisicoDone }) {
  const now = new Date();
  const dow = now.getDay();
  const isWeekday = dow >= 1 && dow <= 5;
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const todayKey = now.toDateString();
  const doneToday = Object.keys(fisicoDone || {}).some((key) => key.startsWith(todayKey) && fisicoDone[key]);
  const notWorkedOut = isWeekday && currentHour >= 20 && !doneToday;

  return (
    <div className="flex flex-col gap-3 px-6 pt-6">
      <div className="text-black font-bold text-base text-center mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        Cosa vuoi fare?
      </div>
      <div className="flex gap-3">
        <button
          onClick={() => onChoose("chat")}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.4)" }}
          className="flex-1 h-28 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150"
        >
          <Send size={24} color="#111111" />
          <span style={{ color: "#000000", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[15px]">Chat</span>
        </button>
        <button
          onClick={() => onChoose("allenati")}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(17,17,17,0.5)" }}
          className="relative flex-1 h-28 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150 overflow-visible"
        >
          {notWorkedOut && (
            <div
              style={{ background: "linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)", boxShadow: "0 2px 5px rgba(22,163,74,0.4)" }}
              className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center rotate-45 z-10"
            >
              <Bell size={11} color="#FFFFFF" strokeWidth={2.5} className="-rotate-45" />
            </div>
          )}
          <Dumbbell size={24} color="#111111" />
          <span style={{ color: "#111111", fontFamily: "'Space Grotesk', sans-serif" }} className="font-semibold text-[15px]">Allenati</span>
        </button>
      </div>
      <WorkoutCalendar fisicoDone={fisicoDone} />
    </div>
  );
}

const GIORNI = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì"];

const FITNESS_PLAN = [
  { week: 1, mattina: ["15 Piegamenti", "Plank 30 secondi"], sera: ["20 Squat", "20 Addominali"] },
  { week: 2, mattina: ["18 Piegamenti", "Plank 40 secondi"], sera: ["25 Squat", "25 Addominali"] },
  { week: 3, mattina: ["20 Piegamenti", "Plank 50 secondi"], sera: ["30 Squat", "30 Addominali"] },
  { week: 4, mattina: ["25 Piegamenti", "Plank 1 minuto"], sera: ["35 Squat", "35 Addominali"] },
];

function getTodayInfo() {
  const jsDay = new Date().getDay(); // 0=domenica, 1=lunedì ... 6=sabato
  const isWeekday = jsDay >= 1 && jsDay <= 5;
  const giornoNome = isWeekday ? GIORNI[jsDay - 1] : null;
  // settimana ciclica 1-4 in base al numero di settimana dell'anno (demo semplice)
  const weekNum = (Math.ceil((new Date().getDate()) / 7) - 1) % 4 + 1;
  return { giornoNome, weekNum, isWeekday };
}

function FisicoStart({ onStart }) {
  const { giornoNome, isWeekday } = getTodayInfo();
  return (
    <div className="flex flex-col items-center justify-center gap-5 px-6 py-10">
      <Dumbbell size={40} color="#111111" />
      <div className="text-black font-bold text-xl text-center" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        Scheda Fitness — 1 Mese
      </div>
      <div className="text-slate-500 text-sm text-center max-w-xs">
        {isWeekday
          ? `Oggi è ${giornoNome}: ecco il tuo allenamento di oggi.`
          : "Oggi è weekend: giorno di riposo, si riparte lunedì."}
      </div>
      <button
        onClick={onStart}
        style={{ backgroundColor: "#111111", fontFamily: "'Space Grotesk', sans-serif" }}
        className="w-full max-w-xs h-14 rounded-2xl text-white font-bold text-[16px] shadow-lg active:scale-95 transition-all duration-150"
      >
        {isWeekday ? "Inizia allenamento" : "Vedi comunque la scheda"}
      </button>
    </div>
  );
}

function FisicoTable({ done, onToggle }) {
  const { giornoNome, weekNum, isWeekday } = getTodayInfo();

  if (!isWeekday) {
    return (
      <div className="px-6 py-16 flex flex-col items-center gap-3 text-center">
        <Moon size={32} color="#111111" />
        <div className="text-black font-bold text-lg" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Giorno di riposo
        </div>
        <div className="text-slate-500 text-sm max-w-xs">
          Nel weekend non ci sono allenamenti in scheda. Si riparte lunedì.
        </div>
      </div>
    );
  }

  const w = FITNESS_PLAN[weekNum - 1];

  return (
    <div className="px-4 py-4 flex flex-col gap-4">
      <div style={{ borderColor: "rgba(17,17,17,0.3)", background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)" }} className="rounded-[24px] border-2 overflow-hidden shadow-sm">
        <div style={{ backgroundColor: "#111111", fontFamily: "'Space Grotesk', sans-serif" }} className="px-4 py-2.5 text-white font-bold text-[14px] flex items-center justify-between">
          <span>{giornoNome}</span>
          <span className="text-white/70 text-[12px] font-medium">Settimana {weekNum}</span>
        </div>
        <div className="p-3 flex flex-col gap-2.5">
          {[{ label: "Mattina", icon: Sunrise, items: w.mattina, key: "mattina" }, { label: "Sera", icon: Moon, items: w.sera, key: "sera" }].map((sess) => (
            <div key={sess.key}>
              <div className="flex items-center gap-1.5 mb-1.5 text-slate-500 text-xs font-semibold tracking-wide">
                <sess.icon size={13} />
                {sess.label.toUpperCase()}
              </div>
              <div className="flex flex-col gap-1.5">
                {sess.items.map((ex, i) => {
                  const dateKey = new Date().toDateString();
                  const id = `${dateKey}-${sess.key}-${i}`;
                  const isDone = done[id];
                  return (
                    <button
                      key={id}
                      onClick={() => onToggle(id)}
                      style={{
                        backgroundColor: isDone ? "rgba(17,17,17,0.08)" : "rgba(255,255,255,0.9)",
                        borderColor: isDone ? "rgba(17,17,17,0.5)" : "rgba(17,17,17,0.2)",
                      }}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border-2 text-left transition-all duration-150 active:scale-[0.97]"
                    >
                      <div
                        style={{ backgroundColor: isDone ? "#111111" : "transparent", borderColor: isDone ? "#111111" : "rgba(17,17,17,0.35)" }}
                        className="w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all duration-150"
                      >
                        {isDone && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                      </div>
                      <span className={`text-[14px] font-medium ${isDone ? "line-through text-slate-500" : "text-black"}`}>{ex}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TypewriterText({ text, onDone }) {
  const [shown, setShown] = useState("");
  useEffect(() => {
    setShown("");
    let i = 0;
    const t = setInterval(() => {
      i++;
      setShown(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(t);
        onDone && onDone();
      }
    }, 22);
    return () => clearInterval(t);
  }, [text]);
  return (
    <span>
      {shown}
      <span style={{ backgroundColor: "#111111" }} className="inline-block w-[2px] h-[1em] ml-0.5 align-middle animate-pulse" />
    </span>
  );
}

function Bubble({ from, text, voice, typewriter, onTypeDone }) {
  const isBot = from === "bot";

  if (isBot) {
    return (
      <div className="flex justify-start mb-3 px-1 animate-in fade-in slide-in-from-bottom-2 duration-300 ease-out">
        <div className="max-w-[85%] text-[14px] leading-relaxed text-black">
          {voice ? <VoiceBubble duration={voice} /> : typewriter ? <TypewriterText text={text} onDone={onTypeDone} /> : text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-end mb-3 animate-in fade-in slide-in-from-bottom-3 zoom-in-95 duration-300 ease-out">
      <div className="relative rounded-2xl overflow-hidden" style={{ width: "fit-content", maxWidth: "78%" }}>
        <div
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(245,245,247,0.88) 45%, rgba(255,255,255,0.9) 100%)",
          }}
          className="absolute inset-0"
        />
        <div
          style={{
            backdropFilter: "blur(45px) saturate(180%) brightness(1.03)",
            WebkitBackdropFilter: "blur(45px) saturate(180%) brightness(1.03)",
            border: "1px solid rgba(0,0,0,0.1)",
            boxShadow: "0 8px 28px rgba(17,17,17,0.14), 0 2px 8px rgba(17,17,17,0.08), inset 0 1.5px 1px rgba(255,255,255,1), inset 0 -1px 2px rgba(17,17,17,0.04)",
          }}
          className="absolute inset-0 rounded-2xl"
        />
        <div
          style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.5) 0%, transparent 45%)" }}
          className="absolute inset-0 pointer-events-none"
        />
        <div className="relative z-10 px-4 py-2.5 text-[14px] leading-snug text-black">
          {voice ? <VoiceBubble duration={voice} /> : text}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [messagesByModule, setMessagesByModule] = useState(SEED_MESSAGES);
  const [input, setInput] = useState("");
  const textareaRef = useState(() => ({ current: null }))[0];
  const [isMultiline, setIsMultiline] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [botTyping, setBotTyping] = useState(false);
  const [sendPulse, setSendPulse] = useState(false);
  const [typedModules, setTypedModules] = useState({});
  const [menuPressed, setMenuPressed] = useState(false);
  const [fisicoMode, setFisicoMode] = useState(null);
  const [projects, setProjects] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [showNewProject, setShowNewProject] = useState(false);
  const [recapMode, setRecapMode] = useState(null);
  const [saluteMode, setSaluteMode] = useState(null);
  const [tempoMode, setTempoMode] = useState(null);
  const [tempoValues, setTempoValues] = useState({ tiktokH: "", tiktokM: "", totaleH: "", totaleM: "" });
  const [soldiMode, setSoldiMode] = useState(null);
  const [valoriMode, setValoriMode] = useState(null);
  const [valoriDayStatus, setValoriDayStatus] = useState({});
  const [speseOggi, setSpeseOggi] = useState([]);
  const [abbonamenti, setAbbonamenti] = useState([]);
  const [sfizi, setSfizi] = useState([]);
  const [studioPhase, setStudioPhase] = useState("start"); // start | photo | chat
  const [studioDone, setStudioDone] = useState({});
  const [pastiSelections, setPastiSelections] = useState({});
  const [candyValue, setCandyValue] = useState(null);
  const [mcdValue, setMcdValue] = useState(null);
  const [sushiValue, setSushiValue] = useState(null);
  const [dentiDone, setDentiDone] = useState({});
  const [unghieLastDate, setUnghieLastDate] = useState(null);
  const [docciaLastDate, setDocciaLastDate] = useState(null);
  const [unghieState, setUnghieState] = useState(0);
  const [docciaState, setDocciaState] = useState(0);
  const [lastVisit, setLastVisit] = useState({});

  function computeBadge(moduleId) {
    const last = lastVisit[moduleId];
    if (!last) return 1; // mai visitato: almeno 1 cosa da guardare
    const daysSince = Math.floor((Date.now() - last) / (1000 * 60 * 60 * 24));
    return Math.min(daysSince, 9);
  }

  const homeBadges = Object.fromEntries(
    MODULES.filter((m) => m.id !== "home" && m.id !== "recap").map((m) => [m.id, computeBadge(m.id)])
  );

  function markVisited(moduleId) {
    setLastVisit((p) => ({ ...p, [moduleId]: Date.now() }));
  }

  function openModuleFromHome(id) {
    setActive(id);
    markVisited(id);
    if (id !== "fisico") { setFisicoMode(null); setFisicoStarted(false); }
    if (id !== "lavoro") { setActiveProject(null); setShowNewProject(false); }
    if (id !== "recap") { setRecapMode(null); }
    if (id !== "salute") { setSaluteMode(null); }
    if (id !== "studio") { setStudioPhase("start"); }
    if (id !== "tempo") { setTempoMode(null); }
    if (id !== "soldi") { setSoldiMode(null); }
    if (id !== "valori") { setValoriMode(null); }
  }

  const [fisicoStarted, setFisicoStarted] = useState(false);
  const [fisicoDone, setFisicoDone] = useState({});

  const messages = messagesByModule[active] || [{ from: "bot", text: `Nuova conversazione: ${MODULES.find(m => m.id === active)?.label}` }];
  const activeLabel = active === "lavoro" && activeProject
    ? projects.find((p) => p.id === activeProject)?.name ?? "Progetto"
    : MODULES.find((m) => m.id === active)?.label ?? "Home";

  const isChatView =
    !(active === "fisico" && (!fisicoMode || fisicoMode === "allenati")) &&
    !(active === "recap" && (!recapMode || recapMode === "dati")) &&
    !(active === "lavoro" && !activeProject) &&
    !(active === "salute" && (!saluteMode || saluteMode === "pasti" || saluteMode === "igiene")) &&
    !(active === "studio" && studioPhase !== "chat") &&
    !(active === "tempo" && (!tempoMode || tempoMode === "time")) &&
    !(active === "soldi" && (!soldiMode || soldiMode === "spesoOggi" || soldiMode === "abbonamenti" || soldiMode === "sfizi")) &&
    !(active === "valori" && (!valoriMode || valoriMode === "regole" || valoriMode === "analizza" || valoriMode === "streak")) &&
    !(active === "checkin");

  function pushMessage(moduleId, msg) {
    setMessagesByModule((prev) => ({
      ...prev,
      [moduleId]: [...(prev[moduleId] || []), msg],
    }));
  }

  async function handleSend() {
    if (!input.trim()) return;
    const messageText = input.trim();
    setSendPulse(true);
    setTimeout(() => setSendPulse(false), 400);
    pushMessage(active, { from: "user", text: messageText });
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setIsMultiline(false);
    setBotTyping(true);

    // NOTA IMPORTANTE: questa chiamata funziona solo quando l'app gira come sito
    // pubblicato (Vercel/Netlify) collegato al backend Kai (cartella kai-backend).
    // Dentro l'artifact di anteprima su claude.ai, fetch verso domini esterni
    // non è permesso: in quel caso arriverà il messaggio di errore di fallback.
    const userState = {
      pastiSelections, candyValue, mcdValue, sushiValue,
      dentiDone, unghieState, docciaState,
      fisicoDone,
      valoriDayStatus,
      tempoValues,
      speseOggi, sfizi, abbonamenti,
    };
    const history = messagesByModule[active] || [];
    const reply = await askKai(active, messageText, userState, history);

    setBotTyping(false);
    pushMessage(active, { from: "bot", text: reply });
  }

  function startRecording() {
    setRecording(true);
    setRecordSeconds(0);
  }

  function stopRecording(send) {
    setRecording(false);
    if (send && recordSeconds > 0) {
      const mm = String(Math.floor(recordSeconds / 60)).padStart(2, "0");
      const ss = String(recordSeconds % 60).padStart(2, "0");
      pushMessage(active, { from: "user", voice: `${mm}:${ss}` });
    }
    setRecordSeconds(0);
  }

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  const [appHeight, setAppHeight] = useState(() => (typeof window !== "undefined" ? window.innerHeight : 800));

  useEffect(() => {
    function lockHeight() {
      // Usa l'altezza iniziale del layout (prima che la tastiera compaia) e la mantiene fissa
      setAppHeight(window.innerHeight);
    }
    lockHeight();
    // Ricalcola solo su vero cambio orientamento, non sul resize da tastiera
    window.addEventListener("orientationchange", lockHeight);
    return () => window.removeEventListener("orientationchange", lockHeight);
  }, []);

  useEffect(() => {
    if (!window.visualViewport) return;
    function handleViewport() {
      // Quando la tastiera si apre, il visualViewport si riduce ma il layout resta fermo:
      // scrolliamo la pagina a 0 per evitare che iOS sposti tutto verso l'alto
      window.scrollTo(0, 0);
    }
    window.visualViewport.addEventListener("resize", handleViewport);
    window.visualViewport.addEventListener("scroll", handleViewport);
    return () => {
      window.visualViewport.removeEventListener("resize", handleViewport);
      window.visualViewport.removeEventListener("scroll", handleViewport);
    };
  }, []);

  return (
    <div
      className="relative w-full overflow-hidden font-sans flex flex-col"
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", height: `${appHeight}px`, position: "fixed", top: 0, left: 0, right: 0 }}
    >
      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; } html, body { position: fixed; overflow: hidden; width: 100%; height: 100%; overscroll-behavior: none; }`}</style>
      {/* Background ambient blobs */}
      <div style={{ position: "fixed", inset: 0 }} className="bg-white overflow-hidden pointer-events-none">
        <div style={{ background: "radial-gradient(circle, rgba(120,150,255,0.4) 0%, transparent 70%)" }} className="absolute -top-16 -left-20 w-[26rem] h-[26rem] rounded-full blur-3xl animate-pulse" />
        <div style={{ background: "radial-gradient(circle, rgba(255,180,120,0.35) 0%, transparent 70%)", animationDelay: "1.5s" }} className="absolute top-1/4 -right-24 w-[28rem] h-[28rem] rounded-full blur-3xl animate-pulse" />
        <div style={{ background: "radial-gradient(circle, rgba(180,255,200,0.35) 0%, transparent 70%)", animationDelay: "3s" }} className="absolute bottom-10 left-1/5 w-96 h-96 rounded-full blur-3xl animate-pulse" />
        <div style={{ background: "radial-gradient(circle, rgba(255,150,220,0.3) 0%, transparent 70%)", animationDelay: "0.7s" }} className="absolute bottom-1/4 right-0 w-80 h-80 rounded-full blur-3xl animate-pulse" />
        <div style={{ background: "radial-gradient(circle, rgba(180,200,255,0.25) 0%, transparent 70%)", animationDelay: "2.2s" }} className="absolute top-1/2 left-1/3 w-72 h-72 rounded-full blur-3xl animate-pulse" />
      </div>

      {/* Header */}
      <div
        className="relative z-20 flex items-center justify-between px-5 pt-5 pb-3 shrink-0"
        style={{
          background: "linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.55) 100%)",
          backdropFilter: "blur(30px) saturate(180%)",
          WebkitBackdropFilter: "blur(30px) saturate(180%)",
        }}
      >
        <button
          onPointerDown={() => setMenuPressed(true)}
          onPointerUp={() => setMenuPressed(false)}
          onPointerLeave={() => setMenuPressed(false)}
          onClick={() => setMenuOpen(true)}
          style={{
            background: menuPressed || menuOpen
              ? "linear-gradient(135deg, rgba(17,17,17,0.2) 0%, rgba(17,17,17,0.1) 100%)"
              : "linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.4) 100%)",
            backdropFilter: "blur(20px) saturate(200%)",
            WebkitBackdropFilter: "blur(20px) saturate(200%)",
            border: "1.2px solid rgba(255,255,255,0.9)",
            boxShadow: menuPressed || menuOpen
              ? "0 2px 8px rgba(17,17,17,0.15), inset 0 1px 2px rgba(17,17,17,0.1)"
              : "0 4px 16px rgba(17,17,17,0.15), inset 0 1.5px 1px rgba(255,255,255,1), inset 0 -1px 2px rgba(17,17,17,0.04)",
          }}
          className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 ${menuPressed ? "scale-90" : ""}`}
        >
          {menuOpen ? <X size={18} color="#111111" strokeWidth={2.5} /> : <Menu size={18} color="#111111" strokeWidth={2.5} />}
        </button>
        <div className="text-center flex items-center gap-1.5">
          <span className="text-lg">{(() => { const Icon = MODULE_ICON[active]; return <Icon size={18} className="text-black" />; })()}</span>
          <div
            className="text-lg font-bold text-black tracking-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {activeLabel}
          </div>
        </div>
        <div className="w-11 h-11" />
      </div>

      {/* Chat area */}
      {active === "fisico" && !fisicoMode ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28">
          <FisicoChoice
            onChoose={setFisicoMode}
            fisicoDone={fisicoDone}
          />
        </div>
      ) : active === "fisico" && fisicoMode === "allenati" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28 flex flex-col">
          <BackButton onBack={() => { setFisicoMode(null); setFisicoStarted(false); }} />
          {fisicoStarted ? (
            <FisicoTable done={fisicoDone} onToggle={(id) => setFisicoDone((p) => ({ ...p, [id]: !p[id] }))} />
          ) : (
            <FisicoStart onStart={() => setFisicoStarted(true)} />
          )}
        </div>
      ) : active === "salute" && !saluteMode ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28">
          <SaluteChoice onChoose={setSaluteMode} pastiSelections={pastiSelections} dentiDone={dentiDone} />
        </div>
      ) : active === "salute" && saluteMode === "pasti" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28 flex flex-col">
          <BackButton onBack={() => setSaluteMode(null)} />
          <SalutePasti
            selections={pastiSelections}
            onToggle={(slot, value) => setPastiSelections((p) => {
              const current = p[slot] || [];
              const next = current.includes(value)
                ? current.filter((v) => v !== value)
                : [...current, value];
              return { ...p, [slot]: next };
            })}
            candyValue={candyValue}
            onCandySet={setCandyValue}
            mcdValue={mcdValue}
            onMcdSet={setMcdValue}
            sushiValue={sushiValue}
            onSushiSet={setSushiValue}
          />
        </div>
      ) : active === "salute" && saluteMode === "igiene" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28 flex flex-col">
          <BackButton onBack={() => setSaluteMode(null)} />
          <SaluteIgiene
            dentiDone={dentiDone}
            onToggleDenti={(key) => setDentiDone((p) => ({ ...p, [key]: !p[key] }))}
            unghieLastDate={unghieLastDate}
            unghieState={unghieState}
            onCycleUnghie={() => {
              const next = (unghieState + 1) % 3;
              setUnghieState(next);
              if (next === 1) setUnghieLastDate(new Date().toDateString());
              if (next === 0) setUnghieLastDate(null);
            }}
            docciaLastDate={docciaLastDate}
            docciaState={docciaState}
            onCycleDoccia={() => {
              const next = (docciaState + 1) % 3;
              setDocciaState(next);
              if (next === 1) setDocciaLastDate(new Date().toDateString());
              if (next === 0) setDocciaLastDate(null);
            }}
          />
        </div>
      ) : active === "studio" && studioPhase === "start" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28">
          <StudioLoad onLoad={() => setStudioPhase("photo")} />
        </div>
      ) : active === "studio" && studioPhase === "photo" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28 flex flex-col">
          <BackButton onBack={() => setStudioPhase("start")} />
          <StudioUploadPhoto
            onPhotoReady={(photoUrl) => {
              setStudioPhase("chat");
              pushMessage("studio", { from: "user", text: "📷 Foto compiti caricata" });
              setBotTyping(true);
              setTimeout(() => {
                setBotTyping(false);
                pushMessage("studio", { from: "bot", text: "Ho letto la foto! Ecco i compiti di oggi:" });
                pushMessage("studio", { from: "bot", text: "", studioTable: true });
              }, 1200);
            }}
          />
        </div>
      ) : active === "tempo" && !tempoMode ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28">
          <TempoChoice onChoose={setTempoMode} tempoValues={tempoValues} />
        </div>
      ) : active === "tempo" && tempoMode === "time" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28 flex flex-col">
          <BackButton onBack={() => setTempoMode(null)} />
          <TempoTime
            values={tempoValues}
            onChange={(key, val) => setTempoValues((p) => ({ ...p, [key]: val }))}
            onSave={() => {
              pushMessage("tempo", { from: "bot", text: `Segnato: ${tempoValues.tiktokH || 0}h ${tempoValues.tiktokM || 0}m su TikTok, ${tempoValues.totaleH || 0}h ${tempoValues.totaleM || 0}m di telefono totale oggi.` });
              setTempoMode(null);
            }}
          />
        </div>
      ) : active === "soldi" && !soldiMode ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28">
          <SoldiChoice onChoose={setSoldiMode} speseOggi={speseOggi} sfizi={sfizi} abbonamenti={abbonamenti} />
        </div>
      ) : active === "soldi" && soldiMode === "spesoOggi" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28 flex flex-col">
          <BackButton onBack={() => setSoldiMode(null)} />
          <SoldiTracker
            items={speseOggi}
            onAdd={(s) => setSpeseOggi((p) => [...p, s])}
            onRemove={(i) => setSpeseOggi((p) => p.filter((_, idx) => idx !== i))}
            title="Totale speso oggi"
            placeholder="Cosa hai comprato..."
            addLabel="Aggiungi spesa"
          />
        </div>
      ) : active === "soldi" && soldiMode === "sfizi" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28 flex flex-col">
          <BackButton onBack={() => setSoldiMode(null)} />
          <SoldiTracker
            items={sfizi}
            onAdd={(s) => setSfizi((p) => [...p, s])}
            onRemove={(i) => setSfizi((p) => p.filter((_, idx) => idx !== i))}
            title="Totale sfizi"
            placeholder="Che sfizio ti sei tolto..."
            addLabel="Aggiungi sfizio"
          />
        </div>
      ) : active === "soldi" && soldiMode === "abbonamenti" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28 flex flex-col">
          <BackButton onBack={() => setSoldiMode(null)} />
          <SoldiTracker
            items={abbonamenti}
            onAdd={(a) => setAbbonamenti((p) => [...p, a])}
            onRemove={(i) => setAbbonamenti((p) => p.filter((_, idx) => idx !== i))}
            title="Totale abbonamenti al mese"
            placeholder="Nome abbonamento (es. Netflix)..."
            addLabel="Aggiungi abbonamento"
            suffix="/mese"
          />
        </div>
      ) : active === "valori" && !valoriMode ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28">
          <ValoriChoice onChoose={setValoriMode} dayStatus={valoriDayStatus} />
        </div>
      ) : active === "valori" && valoriMode === "regole" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28 flex flex-col">
          <BackButton onBack={() => setValoriMode(null)} />
          <ValoriRegole />
        </div>
      ) : active === "valori" && valoriMode === "analizza" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28 flex flex-col">
          <BackButton onBack={() => setValoriMode(null)} />
          <ValoriAnalizza
            onSendPhoto={() => {
              setValoriMode("psicologo");
              pushMessage("valori", { from: "user", text: "📷 Foto della situazione inviata" });
              setBotTyping(true);
              setTimeout(() => {
                setBotTyping(false);
                pushMessage("valori", { from: "bot", text: "Ho visto la foto. Raccontami un po' di più: cosa è successo esattamente?" });
              }, 1200);
            }}
            onSendVoice={() => {
              setValoriMode("psicologo");
              pushMessage("valori", { from: "user", voice: "00:12" });
              setBotTyping(true);
              setTimeout(() => {
                setBotTyping(false);
                pushMessage("valori", { from: "bot", text: "Ti ho ascoltato. Vuoi dirmi anche come ti senti rispetto a questa cosa?" });
              }, 1200);
            }}
            onSendChat={() => setValoriMode("psicologo")}
          />
        </div>
      ) : active === "valori" && valoriMode === "streak" ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28 flex flex-col">
          <BackButton onBack={() => setValoriMode(null)} />
          <ValoriStreak
            dayStatus={valoriDayStatus}
            onCycleDay={() => {
              const todayKey = new Date().toDateString();
              setValoriDayStatus((p) => {
                const current = p[todayKey] || 0;
                const next = (current + 1) % 3; // 0 -> 1 -> 2 -> 0
                return { ...p, [todayKey]: next };
              });
            }}
          />
        </div>
      ) : active === "checkin" ? (
        <CheckinCountdown />
      ) : active === "lavoro" && !activeProject ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28">
          <ProjectsList
            projects={projects}
            onOpen={(id) => setActiveProject(id)}
            onNew={() => setShowNewProject(true)}
            showNewForm={showNewProject}
            newName={newProjectName}
            setNewName={setNewProjectName}
            newDesc={newProjectDesc}
            setNewDesc={setNewProjectDesc}
            onConfirmNew={() => {
              if (!newProjectName.trim()) return;
              const id = `proj-${Date.now()}`;
              setProjects((p) => [...p, { id, name: newProjectName.trim(), description: newProjectDesc.trim() }]);
              setNewProjectName("");
              setNewProjectDesc("");
              setShowNewProject(false);
              setActiveProject(id);
            }}
            onCancelNew={() => {
              setShowNewProject(false);
              setNewProjectName("");
              setNewProjectDesc("");
            }}
          />
        </div>
      ) : active === "recap" && !recapMode ? (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pb-28">
          <RecapChoice
            onChoose={setRecapMode}
            statsData={{ pastiSelections, fisicoDone, valoriDayStatus, tempoValues, speseOggi, sfizi }}
          />
        </div>
      ) : active === "recap" && recapMode === "dati" ? (
        <>
          <div className="relative z-10 flex-1 min-h-0 px-1 py-1 flex flex-col">
            <BackButton onBack={() => setRecapMode(null)} />
            <RecapData
              onGoChat={() => setRecapMode("chat")}
              statsData={{ pastiSelections, fisicoDone, valoriDayStatus, tempoValues, speseOggi, sfizi, abbonamenti, dentiDone, unghieState, docciaState, candyValue, mcdValue, sushiValue }}
            />
          </div>
          <button
            onClick={() => setRecapMode("chat")}
            style={{ backgroundColor: "#111111", fontFamily: "'Space Grotesk', sans-serif" }}
            className="absolute bottom-5 right-5 z-20 h-11 px-4 rounded-full text-white font-semibold text-[13px] shadow-lg active:scale-95 transition-all duration-150 flex items-center gap-1.5"
          >
            <Send size={14} color="#FFFFFF" />
            Chat
          </button>
        </>
      ) : (
        <div
          className="relative z-10 flex-1 min-h-0 overflow-y-auto px-5 pt-2 pb-28"
        >
          {active === "lavoro" && activeProject && (
            <BackButton onBack={() => setActiveProject(null)} />
          )}
          {active === "valori" && valoriMode === "psicologo" && (
            <BackButton onBack={() => setValoriMode(null)} />
          )}
          {active === "home" && (
            <HomeDashboard
              badges={homeBadges}
              onOpenModule={openModuleFromHome}
            />
          )}
          {active === "home" && messages.length === 0 && (
            <StartChatButton
              onStart={() => pushMessage("home", { from: "bot", text: "Ciao! Come sta andando oggi?" })}
              badges={homeBadges}
              onGoModule={openModuleFromHome}
            />
          )}
          {messages.map((m, i) =>
            m.studioTable ? (
              <StudioTable key={`${active}-${i}`} done={studioDone} onToggle={(idx) => setStudioDone((p) => ({ ...p, [idx]: !p[idx] }))} />
            ) : (
              <Bubble
                key={`${active}-${i}`}
                from={m.from}
                text={m.text}
                voice={m.voice}
                typewriter={i === 0 && m.from === "bot" && !typedModules[active]}
                onTypeDone={() => setTypedModules((p) => ({ ...p, [active]: true }))}
              />
            )
          )}
          {!(active === "home" && messages.length === 0) && <TypingIcon />}
        </div>
      )}

      {/* Input bar */}
      {!(active === "fisico" && (!fisicoMode || fisicoMode === "allenati")) && !(active === "recap" && (!recapMode || recapMode === "dati")) && !(active === "salute" && (!saluteMode || saluteMode === "pasti" || saluteMode === "igiene")) && !(active === "home" && messages.length === 0) && !(active === "tempo" && (!tempoMode || tempoMode === "time")) && !(active === "soldi" && (!soldiMode || soldiMode === "spesoOggi" || soldiMode === "abbonamenti" || soldiMode === "sfizi")) && !(active === "valori" && (!valoriMode || valoriMode === "regole" || valoriMode === "analizza" || valoriMode === "streak")) && !(active === "checkin") && !(active === "lavoro" && !activeProject) && !(active === "studio" && studioPhase !== "chat") && (
      <div className="absolute bottom-0 left-0 right-0 z-20 px-5 pb-6 pt-2">
        <GlassPanel expanded={isMultiline && !recording} className="flex items-center gap-2 px-2 py-1.5 transition-all duration-200">
          {recording ? (
            <div className="flex-1 flex items-center gap-3 px-3 py-2 animate-in fade-in duration-200">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shrink-0" />
              <div className="flex items-center gap-[3px] flex-1 h-6 overflow-hidden">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    style={{ backgroundColor: "rgba(17,17,17,0.7)", height: `${6 + ((i * 37) % 16)}px`, animationDelay: `${i * 40}ms` }}
                    className="w-[3px] rounded-full shrink-0 animate-pulse"
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-black shrink-0 tabular-nums">
                {String(Math.floor(recordSeconds / 60)).padStart(2, "0")}:{String(recordSeconds % 60).padStart(2, "0")}
              </span>
            </div>
          ) : (
            <textarea
              ref={(el) => { textareaRef.current = el; }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Scrivi un messaggio..."
              rows={1}
              enterKeyHint="send"
              autoCapitalize="sentences"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", maxHeight: "96px" }}
              className="flex-1 bg-transparent outline-none px-2.5 py-2 text-[14.5px] text-black placeholder:text-slate-400/80 resize-none no-scrollbar"
              onInput={(e) => {
                e.target.style.height = "auto";
                const newHeight = Math.min(e.target.scrollHeight, 96);
                e.target.style.height = newHeight + "px";
                setIsMultiline(newHeight > 30);
              }}
            />
          )}

          {recording ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => stopRecording(false)}
                style={{
                  background: "linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.3) 100%)",
                  backdropFilter: "blur(30px) saturate(200%)",
                  WebkitBackdropFilter: "blur(30px) saturate(200%)",
                  border: "1.2px solid rgba(255,255,255,0.8)",
                  boxShadow: "0 4px 12px rgba(17,17,17,0.15), inset 0 1px 1px rgba(255,255,255,0.9)",
                }}
                className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-all duration-150"
              >
                <X size={16} className="text-slate-600" />
              </button>
              <button
                onClick={() => stopRecording(true)}
                style={{ backgroundColor: "#111111" }} className="w-9 h-9 rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform duration-150 animate-in zoom-in-90"
              >
                <Send size={16} className="text-white" />
              </button>
            </div>
          ) : input.trim() ? (
            <button
              onClick={handleSend}
              style={{
                background: sendPulse
                  ? "linear-gradient(135deg, rgba(17,17,17,0.25) 0%, rgba(17,17,17,0.1) 100%)"
                  : "linear-gradient(135deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.3) 100%)",
                backdropFilter: "blur(30px) saturate(200%)",
                WebkitBackdropFilter: "blur(30px) saturate(200%)",
                border: "1.2px solid rgba(255,255,255,0.85)",
                boxShadow: "0 4px 14px rgba(17,17,17,0.18), inset 0 1px 1px rgba(255,255,255,0.95)",
              }}
              className={`w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-all duration-150 ${
                sendPulse ? "scale-90" : ""
              }`}
            >
              <Send size={16} color="#111111" />
            </button>
          ) : (
            <button
              onClick={startRecording}
              style={{
                background: "linear-gradient(135deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.3) 100%)",
                backdropFilter: "blur(30px) saturate(200%)",
                WebkitBackdropFilter: "blur(30px) saturate(200%)",
                border: "1.2px solid rgba(255,255,255,0.85)",
                boxShadow: "0 4px 14px rgba(17,17,17,0.18), inset 0 1px 1px rgba(255,255,255,0.95)",
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-all duration-150"
            >
              <Mic size={16} color="#111111" />
            </button>
          )}
        </GlassPanel>
      </div>
      )}

      {/* Sidebar menu */}
      {menuOpen && (
        <div className="absolute inset-0 z-30">
          <div
            className="absolute inset-0 bg-slate-900/25 animate-in fade-in duration-300"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-[78%] max-w-xs border-r-2 shadow-2xl px-4 pt-6 pb-6 flex flex-col animate-in slide-in-from-left-full duration-300 ease-out" style={{ backgroundColor: "#FFFFFF", borderColor: "rgba(0,0,0,0.3)" }}>
            <div className="flex items-center justify-between mb-6 px-2">
              <span
                className="text-xl font-bold text-black flex items-center gap-2"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Menu
              </span>
              <button
                onClick={() => setMenuOpen(false)}
                style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", borderColor: "rgba(0,0,0,0.3)" }} className="w-9 h-9 rounded-xl border-2 flex items-center justify-center active:scale-90 transition-all duration-150"
              >
                <X size={18} className="text-slate-500" />
              </button>
            </div>
            <div className="flex flex-col gap-1.5 overflow-y-auto">
              {MODULES.map((m, idx) => {
                const isActive = active === m.id;
                const Icon = MODULE_ICON[m.id];
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      const goingToFisico = m.id === "fisico" && active !== "fisico";
                      const goingToLavoro = m.id === "lavoro" && active !== "lavoro";
                      const goingToRecap = m.id === "recap" && active !== "recap";
                      const goingToSalute = m.id === "salute" && active !== "salute";
                      const goingToStudio = m.id === "studio" && active !== "studio";
                      const goingToTempo = m.id === "tempo" && active !== "tempo";
                      const goingToSoldi = m.id === "soldi" && active !== "soldi";
                      const goingToValori = m.id === "valori" && active !== "valori";
                      setActive(m.id);
                      markVisited(m.id);
                      if (m.id !== "fisico") { setFisicoMode(null); setFisicoStarted(false); }
                      else if (goingToFisico) { setFisicoMode(null); setFisicoStarted(false); }
                      if (m.id !== "lavoro") { setActiveProject(null); setShowNewProject(false); }
                      else if (goingToLavoro) { setActiveProject(null); setShowNewProject(false); }
                      if (m.id !== "recap") { setRecapMode(null); }
                      else if (goingToRecap) { setRecapMode(null); }
                      if (m.id !== "salute") { setSaluteMode(null); }
                      else if (goingToSalute) { setSaluteMode(null); }
                      if (m.id !== "studio") { setStudioPhase("start"); }
                      else if (goingToStudio) { setStudioPhase("start"); }
                      if (m.id !== "tempo") { setTempoMode(null); }
                      else if (goingToTempo) { setTempoMode(null); }
                      if (m.id !== "soldi") { setSoldiMode(null); }
                      else if (goingToSoldi) { setSoldiMode(null); }
                      if (m.id !== "valori") { setValoriMode(null); }
                      else if (goingToValori) { setValoriMode(null); }
                      setMenuOpen(false);
                    }}
                    style={{
                      animationDelay: `${idx * 30}ms`,
                      backgroundColor: isActive ? "#111111" : "transparent",
                    }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-all duration-150 active:scale-[0.97] animate-in fade-in slide-in-from-left-2 border-2 ${
                      isActive
                        ? "border-transparent shadow-md"
                        : "text-black border-transparent hover:bg-slate-100"
                    }`}
                  >
                    <Icon size={18} color={isActive ? "#FFFFFF" : "#111111"} />
                    <span style={{ color: isActive ? "#FFFFFF" : "#111111" }} className="text-[15px] font-medium flex-1">{m.label}</span>
                    {homeBadges[m.id] > 0 && (
                      <div
                        style={{ background: "linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)", boxShadow: "0 2px 5px rgba(22,163,74,0.4)" }}
                        className="w-5 h-5 flex items-center justify-center rotate-45 shrink-0"
                      >
                        <Bell size={10} color="#FFFFFF" strokeWidth={2.5} className="-rotate-45" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
