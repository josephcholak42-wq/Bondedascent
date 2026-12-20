export type AppSide = "dynamic" | "playroom";

const SIDE_STORAGE_KEY = "ba-active-side";

export const PLAYROOM_ROUTES = new Set<string>([
  "/playroom",
  "/play-sessions",
  "/scene-scripts",
  "/roleplay-library",
  "/intensity-ladder",
  "/sensation-roulette",
  "/wagers",
  "/obedience-trials",
  "/endurance-challenges",
  "/locked-media",
  "/secrets",
]);

export function getSideForPath(path: string): AppSide {
  const cleanPath = path.split("?")[0];
  return PLAYROOM_ROUTES.has(cleanPath) ? "playroom" : "dynamic";
}

export function getSavedSide(): AppSide {
  try {
    const val = localStorage.getItem(SIDE_STORAGE_KEY);
    return val === "playroom" ? "playroom" : "dynamic";
  } catch {
    return "dynamic";
  }
}

export function saveSide(side: AppSide) {
  try {
    localStorage.setItem(SIDE_STORAGE_KEY, side);
  } catch {}
}
