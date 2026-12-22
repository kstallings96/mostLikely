/**
 * Spinners for /demo, built from the saved chances in config/demo/. Every
 * chance and every possible answer came from the model (npm run build-demo);
 * only which slice the wheel lands on is decided here, at random.
 */
import choices from "@/config/demo/choices.json";
import type { MergedEntry } from "./merge";
import { OTHER_WORDS_KEY } from "./normalize";
import { sampleIndex, type Rng, type SpinResult } from "./sample";

export interface Choice {
  /** Answers with their own slice, and their true chances. */
  values: { value: string; p: number }[];
  /** Real answers from the leftover slice; each spin there shows one of them. */
  others: string[];
}

export function choiceFor(id: string): Choice {
  const c = (choices as Record<string, Choice>)[id];
  if (!c) throw new Error(`No saved chances for "${id}". Run npm run build-demo -- choices`);
  return c;
}

export function barsFor(c: Choice): MergedEntry[] {
  const rest = 1 - c.values.reduce((s, v) => s + v.p, 0);
  const bar = (key: string, p: number): MergedEntry => ({ key, p, tokens: [], tokenCount: 0 });
  return [
    ...c.values.map((v) => bar(v.value, v.p)),
    ...(rest > 0 && c.others.length ? [bar(OTHER_WORDS_KEY, rest)] : []),
  ];
}

export function drawFrom(c: Choice, rng: Rng): SpinResult {
  const bars = barsFor(c);
  const { key, p } =
    bars[
      sampleIndex(
        bars.map((b) => b.p),
        rng,
      )
    ];
  if (key !== OTHER_WORDS_KEY) return { key, tokenId: -1, text: key, p };
  const value = c.others[Math.floor(rng() * c.others.length)];
  return { key: value, tokenId: -1, text: value, p: p / c.others.length };
}

export function countOf(results: SpinResult[], value: string): number {
  return results.filter((r) => r.key === value).length;
}

/** "red 6 · yellow 2 · blue 1", most common first. */
export function tally(results: SpinResult[]): string {
  const counts = new Map<string, number>();
  for (const r of results) counts.set(r.key, (counts.get(r.key) ?? 0) + 1);
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `${k} ${n}`)
    .join(" · ");
}
