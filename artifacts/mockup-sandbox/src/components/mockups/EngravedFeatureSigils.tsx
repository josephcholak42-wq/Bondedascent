const palette = {
  command: "#c96b69",
  communication: "#b7b4ac",
  rituals: "#c28b59",
  rewards: "#d4a24e",
  play: "#e87640",
};

type SigilKind = "command" | "communication" | "rituals" | "rewards" | "play";

function Sigil({ kind, size = 72 }: { kind: SigilKind; size?: number }) {
  const color = palette[kind];
  const common = {
    fill: "none",
    stroke: color,
    strokeWidth: 1.65,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", flex: "none" }}
    >
      <circle {...common} cx="40" cy="40" r="29" opacity=".44" />
      <path {...common} d="M40 7v7M40 66v7M7 40h7M66 40h7" opacity=".52" />
      {kind === "command" && (
        <>
          <path {...common} d="M40 18 57 28v20L40 58 23 48V28z" />
          <path {...common} d="M40 25v30M29 33l11 7 11-7M29 47l11-7 11 7" />
          <circle cx="40" cy="40" r="2.2" fill={color} />
        </>
      )}
      {kind === "communication" && (
        <>
          <path {...common} d="M22 28c0-3 2.5-5.5 5.5-5.5h22c3 0 5.5 2.5 5.5 5.5v12c0 3-2.5 5.5-5.5 5.5H37l-9 7v-7h-.5c-3 0-5.5-2.5-5.5-5.5z" />
          <path {...common} d="M34 52h14c3 0 5-2 5-5v-2M31 33h15M31 39h10" opacity=".9" />
          <path {...common} d="m27 28 4 3 4-3" opacity=".7" />
        </>
      )}
      {kind === "rituals" && (
        <>
          <path {...common} d="M40 18c8 8 13 15 13 22a13 13 0 0 1-26 0c0-7 5-14 13-22Z" />
          <path {...common} d="M40 31c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z" />
          <path {...common} d="M22 56h36M28 61h24" opacity=".7" />
        </>
      )}
      {kind === "rewards" && (
        <>
          <path {...common} d="M40 19 45 32l13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" />
          <path {...common} d="M40 26v22M31 39h18" opacity=".56" />
          <circle cx="40" cy="40" r="3.1" fill={color} />
        </>
      )}
      {kind === "play" && (
        <>
          <path {...common} d="M27 23h26l-2 12a11 11 0 0 1-22 0z" />
          <path {...common} d="M27 27h-5a8 8 0 0 0 9 12M53 27h5a8 8 0 0 1-9 12M40 46v8M32 58h16" />
          <path {...common} d="m40 28 2.2 5.1 5.5.4-4.2 3.5 1.3 5.3-4.8-2.9-4.8 2.9 1.3-5.3-4.2-3.5 5.5-.4z" opacity=".7" />
        </>
      )}
    </svg>
  );
}

const features: { kind: SigilKind; title: string; note: string; index: string }[] = [
  { kind: "command", title: "Command", note: "Authority · direction · resolve", index: "I" },
  { kind: "communication", title: "Communication", note: "Exchange · trust · voice", index: "II" },
  { kind: "rituals", title: "Rituals", note: "Practice · devotion · return", index: "III" },
  { kind: "rewards", title: "Rewards", note: "Recognition · earned favor", index: "IV" },
  { kind: "play", title: "Play Sessions", note: "Presence · intensity · release", index: "V" },
];

export function EngravedFeatureSigils() {
  return (
    <main
      className="min-h-[100dvh] px-5 py-8 text-stone-200 sm:px-8 sm:py-12"
      style={{
        background:
          "radial-gradient(ellipse at 50% -10%, rgba(98,20,28,.26), transparent 48%), #0b0909",
        fontFamily: "Georgia, 'Times New Roman', serif",
      }}
    >
      <section className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-[#5d3027]/70 pb-6 sm:mb-10">
          <div>
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[.32em] text-[#bd8a5b]">
              BondedAscent / symbol study 01
            </p>
            <h1 className="text-3xl font-medium tracking-[.045em] text-[#eee3d5] sm:text-[2.7rem]">
              Engraved feature sigils
            </h1>
          </div>
          <p className="max-w-xs text-xs leading-5 tracking-wide text-[#a69b91]">
            A private vocabulary in cut lines and quiet metal.
            <span className="block text-[#d0b596]">Names stay in view. Meaning stays clear.</span>
          </p>
        </header>

        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-label="Feature sigil family">
          {features.map((feature) => (
            <article
              key={feature.kind}
              className="relative overflow-hidden rounded-sm border border-[#49302b] bg-[#130f0f] px-4 pb-4 pt-5"
              style={{ boxShadow: "inset 0 1px 0 rgba(225,183,134,.035)" }}
            >
              <span className="absolute right-4 top-4 font-mono text-[9px] tracking-[.18em] text-[#80604f]">
                {feature.index}
              </span>
              <div className="mb-4 flex h-[104px] items-center justify-center border-b border-[#382622]">
                <div
                  className="flex h-[88px] w-[88px] items-center justify-center rounded-full"
                  style={{
                    background: "radial-gradient(circle, rgba(117,54,37,.18), rgba(21,13,12,.1) 68%)",
                    boxShadow: "inset 0 0 0 1px rgba(178,119,75,.16)",
                  }}
                >
                  <Sigil kind={feature.kind} size={68} />
                </div>
              </div>
              <h2 className="text-[15px] font-medium tracking-wide text-[#eee1d2]">{feature.title}</h2>
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[.13em] text-[#a18a79]">
                {feature.note}
              </p>
            </article>
          ))}
        </div>

        <section
          className="rounded-sm border border-[#49302b] bg-[#100d0d] p-4 sm:p-5"
          aria-label="Compare icon sizes"
          style={{ boxShadow: "inset 0 1px 0 rgba(225,183,134,.035)" }}
        >
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#382622] pb-3">
            <h2 className="text-sm tracking-[.11em] text-[#dfc8ad]">Scale proof</h2>
            <p className="font-mono text-[9px] uppercase tracking-[.18em] text-[#8f7d70]">
              Navigation size / feature mark
            </p>
          </div>
          <div className="grid grid-cols-1 divide-y divide-[#382622] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
            {features.map((feature) => (
              <div className="flex items-center gap-4 py-3 sm:px-3 lg:flex-col lg:items-start lg:py-1" key={feature.kind}>
                <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#50362f] bg-[#180f0f]">
                  <Sigil kind={feature.kind} size={28} />
                </div>
                <div className="flex min-w-0 flex-1 items-center justify-between gap-3 lg:w-full">
                  <span className="truncate text-xs tracking-wide text-[#d8c9ba]">{feature.title}</span>
                  <Sigil kind={feature.kind} size={48} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-5 flex items-center gap-3 text-[10px] uppercase tracking-[.2em] text-[#8c7869]">
          <span className="h-px w-8 bg-[#8e5138]" />
          Five marks · one engraved hand
        </footer>
      </section>
    </main>
  );
}
