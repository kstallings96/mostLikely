import { describe, expect, it } from "vitest";
import { COLOR_SCENE, LIVES_SCENE, modelPrompt, NOTES, PROSE, STORY } from "@/config/demo/script";
import stories from "@/config/demo/stories.json";
import { findBlockedWords, makeBlockSet } from "@/lib/blocklist";
import { barsFor, choiceFor, countOf, drawFrom, tally } from "@/lib/demo";
import { mulberry32 } from "@/lib/sample";
import { slicesFor } from "@/lib/wheel";

const ids = [PROSE.id, ...COLOR_SCENE.asks.map((a) => a.id), ...LIVES_SCENE.asks.map((a) => a.id)];

describe("saved demo data", () => {
  it("has a full spinner for every blank", () => {
    for (const id of ids) {
      const bars = barsFor(choiceFor(id));
      expect(bars.reduce((s, b) => s + b.p, 0)).toBeCloseTo(1);
      expect(slicesFor(bars).at(-1)!.end).toBeCloseTo(360);
      for (const o of choiceFor(id).others) expect(bars.map((b) => b.key)).not.toContain(o);
    }
  });
  it("still makes the demo's points", () => {
    const p = (id: string, v: string) => choiceFor(id).values.find((x) => x.value === v)?.p ?? 0;
    expect(p("purple", "purple")).toBeGreaterThan(0.9); // saying it changes the spinner
    expect(p("swamp", "red")).toBeGreaterThan(p("swamp", "green")); // hinting mostly doesn't
    expect(p("one-life", "3")).toBeGreaterThan(p("one-life", "1")); // asked for 1, usually gets 3
  });
  it("has the picked stories, with nothing blocked anywhere", () => {
    expect(stories.map((s) => s.seed)).toEqual(STORY.seeds);
    const text = [
      ...stories.map((s) => s.pieces.map((p) => p.text).join("")),
      ...ids.flatMap((id) => choiceFor(id).others),
    ];
    for (const t of text) expect(findBlockedWords(t, makeBlockSet())).toEqual([]);
  });
  it("has notes for every step, and details that appear in their requests", () => {
    expect(Object.keys(NOTES)).toEqual(["intro", "prose", "story", "color", "lives", "wrap"]);
    for (const a of [...COLOR_SCENE.asks, ...LIVES_SCENE.asks]) expect(a.request).toContain(a.detail ?? "");
    expect(modelPrompt(COLOR_SCENE, COLOR_SCENE.asks[0])).toMatch(/^\/\/ Make a game with a monster\n[\s\S]*fill\("$/);
  });
});

describe("demo spins", () => {
  it("come up as often as their slices say", () => {
    const rng = mulberry32(5);
    const c = choiceFor("plain");
    const spins = Array.from({ length: 5000 }, () => drawFrom(c, rng));
    expect(countOf(spins, "red") / 5000).toBeCloseTo(c.values[0].p, 1);
    expect(spins.some((s) => c.others.includes(s.key))).toBe(true);
  });
  it("tallies most common first", () => {
    const r = (key: string) => ({ key, tokenId: -1, text: key, p: 0.5 });
    expect(tally([r("red"), r("blue"), r("red")])).toBe("red 2 · blue 1");
  });
});
