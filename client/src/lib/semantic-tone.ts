export type SemanticTone =
  | "rose"
  | "sky"
  | "emerald"
  | "orange"
  | "amber"
  | "gold"
  | "violet"
  | "slate";

const categoryTones: Record<string, SemanticTone> = {
  "acts of service": "emerald",
  advanced: "violet",
  appearance: "rose",
  attitude: "rose",
  authority: "violet",
  behavior: "emerald",
  bondage: "violet",
  captive: "slate",
  communication: "sky",
  creative: "violet",
  dare: "orange",
  denial: "rose",
  devotion: "rose",
  digital: "slate",
  discipline: "orange",
  domestic: "emerald",
  "dress code": "violet",
  "edge play": "orange",
  emotional: "slate",
  endurance: "amber",
  evening: "amber",
  exposure: "orange",
  fantasy: "violet",
  financial: "emerald",
  foundations: "emerald",
  freedom: "sky",
  gamble: "amber",
  gift: "gold",
  "gifts & treats": "gold",
  greeting: "rose",
  habit: "emerald",
  humiliation: "orange",
  impact: "orange",
  "impact play": "orange",
  interrogation: "orange",
  intimacy: "rose",
  maintenance: "emerald",
  mental: "violet",
  "mind games": "violet",
  mindset: "violet",
  morning: "amber",
  obedience: "emerald",
  "orgasm control": "rose",
  pampering: "rose",
  physical: "orange",
  pleasure: "rose",
  posture: "violet",
  "power exchange": "violet",
  praise: "rose",
  precision: "sky",
  protocol: "violet",
  psychological: "violet",
  "quality time": "sky",
  restriction: "slate",
  ritual: "violet",
  roleplay: "violet",
  routine: "amber",
  sacrifice: "amber",
  seduction: "rose",
  sensory: "violet",
  service: "emerald",
  sexual: "rose",
  silence: "slate",
  skill: "emerald",
  social: "sky",
  survival: "orange",
  teasing: "rose",
  "tedious tasks": "amber",
  time: "amber",
  transition: "violet",
  verbal: "sky",
  worship: "rose",
  written: "sky",
  "safety limits": "slate",
  limits: "slate",
  safety: "slate",
  health: "rose",
  reward: "gold",
  rewards: "gold",
  punishment: "rose",
  "other": "slate",
  affirmation: "rose",
  prayer: "rose",
  mantra: "violet",
  gratitude: "gold",
};

const aliases: Record<string, string> = {
  "gifts/rewards": "gifts & treats",
  "safety limit": "safety limits",
  "sexual limits": "sexual",
  "physical limits": "physical",
  "emotional limits": "emotional",
  "social limits": "social",
  "digital limits": "digital",
  "financial limits": "financial",
  "time limits": "time",
};

export function normalizeTopic(value: string | null | undefined): string {
  const normalized = (value ?? "")
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase()
    .replace(/[_–—-]+/g, " ")
    .replace(/\s+/g, " ");
  return aliases[normalized] ?? normalized;
}

export function getSemanticTone(value: string | null | undefined, context?: "safety-limit"): SemanticTone {
  if (context === "safety-limit") return "slate";
  return categoryTones[normalizeTopic(value)] ?? "slate";
}
