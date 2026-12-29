export type Mode = "ask" | "automatic" | "off";
export type Choice = "allow" | "decline" | null;

export function analyticsMode(country: string | null, gpc: boolean): Mode {
  if (gpc) {
    return "off";
  }
  return country === "US" ? "automatic" : "ask";
}

export function analyticsEnabled(mode: Mode, choice: Choice) {
  return (
    mode !== "off" &&
    (choice === "allow" || (choice === null && mode === "automatic"))
  );
}
