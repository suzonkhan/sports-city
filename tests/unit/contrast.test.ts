import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/app/globals.css", "utf8");

function tokens(selector: string): Record<string, string> {
  const start = css.indexOf(`\n${selector} {`);
  const block = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [
      m[1],
      m[2],
    ]),
  );
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const sportIds = [
  "futsal",
  "football",
  "padel",
  "basketball",
  "badminton",
  "squash",
  "swimming",
  "cricket",
];
const statuses = ["paid", "pending", "cancelled", "reserved"];

const textPairs: [string, string][] = [
  ["foreground", "background"],
  ["foreground", "card"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["muted-foreground", "muted"],
  ["primary-foreground", "primary"],
  ["primary-foreground", "primary-hover"],
  ["success-foreground", "success"],
  ["destructive-foreground", "destructive"],
  ["accent-foreground", "accent"],
  ["brand-foreground", "brand"],
  ["brand-muted-foreground", "brand-surface"],
  ["brand-accent", "brand"],
  ["stage-foreground", "stage"],
  ["stage-foreground", "stage-deep"],
  ["stage-muted-foreground", "stage"],
  ["stage-muted-foreground", "stage-deep"],
  ["electric-foreground", "electric"],
  ["electric-foreground", "electric-hover"],
  ["electric-bright", "stage"],
  ...sportIds.map((id): [string, string] => [`sport-${id}`, `sport-${id}-bg`]),
  ...statuses.map((s): [string, string] => [`status-${s}`, `status-${s}-bg`]),
  ...["free", "booked", "playing", "ending", "paying", "blocked", "closed"].map(
    (v): [string, string] => ["venue-ink", `venue-${v}`],
  ),
];

// Borders of form controls and focus rings need 3:1.
const uiPairs: [string, string][] = [
  ["input", "card"],
  ["input", "background"],
  ["ring", "background"],
  ["ring", "card"],
];

const light = tokens(":root");
const themes = { light, dark: { ...light, ...tokens(".dark") } };

describe.each(Object.entries(themes))("%s theme contrast", (_name, theme) => {
  it.each(textPairs)("text %s on %s is at least 4.5:1", (fg, bg) => {
    expect(ratio(theme[fg], theme[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(uiPairs)("control %s on %s is at least 3:1", (fg, bg) => {
    expect(ratio(theme[fg], theme[bg])).toBeGreaterThanOrEqual(3);
  });
});
