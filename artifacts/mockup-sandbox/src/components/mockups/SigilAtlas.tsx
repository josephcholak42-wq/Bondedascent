import { useState } from "react";

type SigilKind = "command" | "communication" | "rituals" | "rewards" | "play";

const palette: Record<SigilKind, string> = {
  command: "#a94f48",
  communication: "#64766f",
  rituals: "#a26c3d",
  rewards: "#ae8535",
  play: "#b95d35",
};

const entries: {
  kind: SigilKind;
  roman: string;
  title: string;
  phrase: string;
  description: string;
  practice: string;
  prompt: string;
}[] = [
  {
    kind: "command",
    roman: "I",
    title: "Command",
    phrase: "The shape of a clear decision",
    description: "A shared direction begins when someone is willing to name it. Command gives intention a voice, then makes room for a deliberate response.",
    practice: "Name one thing you want to lead today. Keep it small enough to honor.",
    prompt: "Where would a little more certainty change the day?",
  },
  {
    kind: "communication",
    roman: "II",
    title: "Communication",
    phrase: "A thought, offered and received",
    description: "The bond is strengthened by honest exchange: a question asked without armor, and an answer given with care.",
    practice: "Trade one observation each. Listen all the way to the end.",
    prompt: "What have you been meaning to say plainly?",
  },
  {
    kind: "rituals",
    roman: "III",
    title: "Rituals",
    phrase: "Return made visible",
    description: "Small repeated gestures turn intention into a place you can find again. Rituals are the quiet architecture of trust.",
    practice: "Choose a beginning or ending gesture to repeat tonight.",
    prompt: "Which moment deserves to feel more deliberate?",
  },
  {
    kind: "rewards",
    roman: "IV",
    title: "Rewards",
    phrase: "Recognition with meaning",
    description: "A reward is not a tally. It is a considered sign that effort was seen, and that care has been returned.",
    practice: "Notice one effort that might otherwise go unnamed.",
    prompt: "What would make someone feel truly seen?",
  },
  {
    kind: "play",
    roman: "V",
    title: "Play Sessions",
    phrase: "Presence without the noise",
    description: "Play makes room for curiosity, intensity, and release. The point is not a perfect script, but being fully there together.",
    practice: "Set aside a short window with one simple shared intention.",
    prompt: "What kind of energy would feel good to explore?",
  },
];

function Sigil({ kind, size = 120 }: { kind: SigilKind; size?: number }) {
  const color = palette[kind];
  const line = { fill: "none", stroke: color, strokeWidth: 1.45, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true" style={{ display: "block" }}>
      <circle {...line} cx="40" cy="40" r="30" opacity=".36" />
      <path {...line} d="M40 5v8M40 67v8M5 40h8M67 40h8" opacity=".55" />
      {kind === "command" && <><path {...line} d="M40 18 57 28v20L40 58 23 48V28z" /><path {...line} d="M40 25v30M29 33l11 7 11-7M29 47l11-7 11 7" /><circle cx="40" cy="40" r="2" fill={color} /></>}
      {kind === "communication" && <><path {...line} d="M22 28c0-3 2.5-5.5 5.5-5.5h22c3 0 5.5 2.5 5.5 5.5v12c0 3-2.5 5.5-5.5 5.5H37l-9 7v-7h-.5c-3 0-5.5-2.5-5.5-5.5z" /><path {...line} d="M34 52h14c3 0 5-2 5-5v-2M31 33h15M31 39h10" /></>}
      {kind === "rituals" && <><path {...line} d="M40 18c8 8 13 15 13 22a13 13 0 0 1-26 0c0-7 5-14 13-22Z" /><path {...line} d="M40 31c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11ZM22 56h36M28 61h24" /></>}
      {kind === "rewards" && <><path {...line} d="m40 19 5 13 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" /><path {...line} d="M40 26v22M31 39h18" opacity=".65" /><circle cx="40" cy="40" r="2.5" fill={color} /></>}
      {kind === "play" && <><path {...line} d="M27 23h26l-2 12a11 11 0 0 1-22 0zM27 27h-5a8 8 0 0 0 9 12M53 27h5a8 8 0 0 1-9 12M40 46v8M32 58h16" /><path {...line} d="m40 28 2 5 5 .4-4 3.5 1 5-4-3-5 3 1-5-4-3.5 5-.4z" opacity=".7" /></>}
    </svg>
  );
}

export function SigilAtlas() {
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const item = entries[active];
  const color = palette[item.kind];

  return (
    <main style={{ minHeight: "100dvh", background: "#e9e2d5", color: "#302d28", fontFamily: "Georgia, 'Times New Roman', serif", padding: "clamp(22px, 5vw, 64px)" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, borderBottom: "1px solid #c9bdab", paddingBottom: 19 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 26, height: 26, border: "1px solid #9f6652", borderRadius: "50%", display: "grid", placeItems: "center", color: "#9f6652", fontSize: 13 }}>B</span>
            <span style={{ font: "10px ui-monospace, monospace", letterSpacing: ".22em", textTransform: "uppercase", color: "#766e62" }}>BondedAscent · field atlas</span>
          </div>
          <span style={{ font: "10px ui-monospace, monospace", letterSpacing: ".14em", color: "#8a7c6b" }}>A PRIVATE VOCABULARY</span>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "minmax(185px, .72fr) minmax(240px, 1fr) minmax(260px, 1.2fr)", gap: "clamp(24px, 5vw, 68px)", paddingTop: "clamp(38px, 7vw, 84px)" }}>
          <nav aria-label="Practices" style={{ borderRight: "1px solid #c9bdab", paddingRight: 18 }}>
            <p style={{ margin: "0 0 19px", font: "9px ui-monospace, monospace", letterSpacing: ".2em", color: "#8e7965", textTransform: "uppercase" }}>Choose a mark</p>
            <div style={{ display: "grid", gap: 5 }}>
              {entries.map((entry, index) => {
                const selected = index === active;
                return <button key={entry.kind} onClick={() => { setActive(index); setShowPrompt(false); }} aria-current={selected ? "page" : undefined} style={{ appearance: "none", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 12, padding: "13px 8px", border: 0, borderBottom: "1px solid #d5cbbb", borderLeft: selected ? `2px solid ${palette[entry.kind]}` : "2px solid transparent", background: selected ? "#ded5c6" : "transparent", color: selected ? "#302d28" : "#766e62", transition: "background .2s, transform .2s" }}>
                  <span style={{ width: 28, height: 28, display: "grid", placeItems: "center", borderRadius: "50%", background: selected ? "#f0e9dd" : "transparent", color: palette[entry.kind] }}><Sigil kind={entry.kind} size={25} /></span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 14 }}>{entry.title}</span>
                    <span style={{ display: "block", marginTop: 3, font: "9px ui-monospace, monospace", letterSpacing: ".1em", color: "#958675" }}>MARK {entry.roman}</span>
                  </span>
                  {selected && <span style={{ marginLeft: "auto", color, fontSize: 16 }}>›</span>}
                </button>;
              })}
            </div>
            <p style={{ marginTop: 24, font: "italic 12px/1.7 Georgia, serif", color: "#8b8071" }}>Five ways to make intention visible.</p>
          </nav>

          <div aria-live="polite" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 360, position: "relative" }}>
            <div style={{ position: "absolute", width: "min(100%, 330px)", aspectRatio: "1", border: "1px solid #cbbda9", borderRadius: "50%" }} />
            <div style={{ position: "absolute", width: "min(82%, 270px)", aspectRatio: "1", border: "1px dashed #c8b8a2", borderRadius: "50%" }} />
            <span style={{ position: "absolute", top: "12%", left: "16%", width: 4, height: 4, background: "#ae8058", borderRadius: "50%" }} />
            <span style={{ position: "absolute", bottom: "16%", right: "13%", width: 5, height: 5, background: "#829087", borderRadius: "50%" }} />
            <div key={item.kind} style={{ position: "relative", zIndex: 1, padding: 29, background: "#eee8dd", borderRadius: "50%", boxShadow: "0 12px 38px rgba(67,48,31,.08)" }}>
              <Sigil kind={item.kind} size={116} />
            </div>
            <span style={{ position: "relative", marginTop: 21, font: "9px ui-monospace, monospace", letterSpacing: ".2em", color: "#978774" }}>PLATE {item.roman.padStart(2, "0")} / 05</span>
          </div>

          <article style={{ alignSelf: "center", padding: "10px 0 10px 4px" }}>
            <p style={{ margin: "0 0 17px", font: "10px ui-monospace, monospace", letterSpacing: ".18em", color, textTransform: "uppercase" }}>Mark {item.roman} · {item.kind}</p>
            <h1 style={{ margin: 0, fontSize: "clamp(34px, 4.5vw, 58px)", lineHeight: 1.03, fontWeight: 400, letterSpacing: "-.035em" }}>{item.title}</h1>
            <p style={{ margin: "12px 0 24px", font: "italic 17px/1.45 Georgia, serif", color: "#887762" }}>{item.phrase}</p>
            <div style={{ width: 42, height: 1, background: color, marginBottom: 21 }} />
            <p style={{ maxWidth: 380, margin: 0, fontSize: 15, lineHeight: 1.8, color: "#5f584e" }}>{item.description}</p>
            <div style={{ marginTop: 28, padding: "15px 17px", borderLeft: `2px solid ${color}`, background: "#e1d8ca" }}>
              <span style={{ display: "block", marginBottom: 7, font: "9px ui-monospace, monospace", letterSpacing: ".16em", color: "#897966", textTransform: "uppercase" }}>A practice to try</span>
              <span style={{ fontSize: 14, lineHeight: 1.6, color: "#49443c" }}>{item.practice}</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginTop: 23 }}>
              <button onClick={() => setFocused(!focused)} style={{ cursor: "pointer", border: `1px solid ${focused ? color : "#9b8873"}`, background: focused ? color : "transparent", color: focused ? "#f4eee4" : "#51483d", padding: "11px 15px", font: "10px ui-monospace, monospace", letterSpacing: ".08em", textTransform: "uppercase" }}>{focused ? "Current focus ✓" : "Set as current focus"}</button>
              <button onClick={() => setShowPrompt(!showPrompt)} style={{ cursor: "pointer", border: 0, background: "transparent", color: "#796d5e", padding: "10px 4px", font: "italic 13px Georgia, serif" }}>{showPrompt ? "Close reflection" : "Open a reflection ↗"}</button>
            </div>
            {showPrompt && <div style={{ marginTop: 14, padding: "13px 15px", border: "1px solid #c9bdab", color: "#675d50", font: "italic 14px/1.6 Georgia, serif" }}>{item.prompt}</div>}
          </article>
        </section>

        <footer style={{ marginTop: "clamp(45px, 7vw, 88px)", borderTop: "1px solid #c9bdab", paddingTop: 15, display: "flex", justifyContent: "space-between", gap: 12, color: "#8d806e", font: "9px ui-monospace, monospace", letterSpacing: ".12em", textTransform: "uppercase" }}>
          <span>One vocabulary · many ways to meet</span><span>Field notes / 01—05</span>
        </footer>
      </div>
      <style>{`@media(max-width:760px){ main section[style*="grid-template-columns"]{grid-template-columns:1fr!important;gap:26px!important} main section nav{border-right:0!important;padding-right:0!important} main section nav>div{grid-template-columns:repeat(2,minmax(0,1fr))!important} main section nav>div button{min-height:62px} main section>div:nth-child(2){min-height:280px!important} main section article{padding:0!important} } @media(max-width:420px){main section nav>div{grid-template-columns:1fr!important}}`}</style>
    </main>
  );
}
