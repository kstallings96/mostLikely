/**
 * npm run build-demo -- choices   the spinners on /demo → config/demo/choices.json
 * npm run build-demo -- stories   the picked stories    → config/demo/stories.json
 * npm run build-demo -- candidates  prints stories to pick from, saves nothing
 *
 * Asks a small code model (about 1.3 GB, downloaded once into .cache) for its
 * real chances, so the demo page itself needs no model and no internet.
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { AutoModelForCausalLM, AutoTokenizer, env, Tensor } from "@huggingface/transformers";
import { PLURALS } from "@/config/game";
import { COLOR_SCENE, DEMO_MODEL, LIVES_SCENE, modelPrompt, PROSE, STORY } from "@/config/demo/script";
import { isBlockedWord, makeBlockSet } from "@/lib/blocklist";
import { stripEdges } from "@/lib/normalize";
import { mulberry32, sampleIndex } from "@/lib/sample";

env.cacheDir = path.resolve(".cache/transformers");
const blockSet = makeBlockSet();
const blocked = (s: string) =>
  s.split(/\s+/).some((w) => isBlockedWord(stripEdges(w.toLowerCase()), blockSet, PLURALS));
const round = (p: number) => Math.round(p * 1e5) / 1e5;

async function main() {
  const tok = await AutoTokenizer.from_pretrained(DEMO_MODEL);
  const model = await AutoModelForCausalLM.from_pretrained(DEMO_MODEL, { dtype: "fp16" });
  const encode = (t: string) => tok.encode(t, { add_special_tokens: false });
  const decode = (id: number) => tok.decode([id], { clean_up_tokenization_spaces: false });

  async function next(ids: number[]): Promise<Float64Array> {
    const n = ids.length;
    const { logits } = await model({
      input_ids: new Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, n]),
      attention_mask: new Tensor("int64", new BigInt64Array(n).fill(BigInt(1)), [1, n]),
    });
    const [, len, v] = logits.dims as number[];
    const row = Float64Array.from((logits.data as Float32Array).subarray((len - 1) * v, len * v), Number);
    const max = row.reduce((a, b) => Math.max(a, b), -Infinity);
    let sum = 0;
    for (let i = 0; i < v; i++) sum += row[i] = Math.exp(row[i] - max);
    for (let i = 0; i < v; i++) row[i] /= sum;
    return row;
  }

  /**
   * Chances for a whole value ("purple", "100"), which the model may write in
   * several pieces: keep extending the likeliest unfinished value. `values`
   * are the ones big enough for their own slice, with their true chances.
   * `others` are real answers drawn from everything else, for spins that land
   * on the leftover slice.
   */
  async function choices(prompt: string, stop: RegExp) {
    const base = encode(prompt);
    const seen = new Map<string, Float64Array>();
    const after = async (ids: number[]) => {
      const key = ids.join();
      if (!seen.has(key)) seen.set(key, await next([...base, ...ids]));
      return seen.get(key)!;
    };
    const finished = (s: string) => {
      const t = s.trimStart();
      const at = t ? t.search(stop) : -1;
      return at < 0 ? null : t.slice(0, at).trim().toLowerCase();
    };

    const done = new Map<string, number>();
    const open = [{ ids: [] as number[], s: "", p: 1 }];
    for (let calls = 0; calls < 40 && open.length; calls++) {
      open.sort((x, y) => y.p - x.p);
      const cur = open.shift()!;
      if (cur.p < 0.002) break;
      const probs = await after(cur.ids);
      for (let i = 0; i < probs.length; i++) {
        const p = cur.p * probs[i];
        if (p < 0.0003) continue;
        const s = cur.s + decode(i);
        const value = finished(s);
        if (value === null) open.push({ ids: [...cur.ids, i], s, p });
        else if (value && !blocked(value)) done.set(value, (done.get(value) ?? 0) + p);
      }
    }
    const values = [...done]
      .filter(([, p]) => p >= 0.015)
      .sort((x, y) => y[1] - x[1])
      .slice(0, 7)
      .map(([value, p]) => ({ value, p: round(p) }));

    const own = new Set(values.map((v) => v.value));
    const others: string[] = [];
    const rng = mulberry32(1);
    for (let tries = 0; tries < 2000 && others.length < 24 && seen.size < 110; tries++) {
      const ids: number[] = [];
      let s = "";
      while (ids.length < 12 && finished(s) === null) {
        const id = sampleIndex(await after(ids), rng);
        ids.push(id);
        s += decode(id);
      }
      const value = finished(s);
      if (value && !own.has(value) && !blocked(value)) others.push(value);
    }
    return { values, others };
  }

  if (process.argv[2] === "stories" || process.argv[2] === "candidates") {
    const out = [];
    const saving = process.argv[2] === "stories";
    for (const seed of saving ? STORY.seeds : [1, 2, 3, 4, 5, 6, 7, 8]) {
      const rng = mulberry32(seed);
      const ids = encode(STORY.start);
      const pieces: { text: string; p: number; alts: { text: string; p: number }[] }[] = [];
      while (pieces.length < 48) {
        const probs = await next(ids);
        for (let i = 0; i < probs.length; i++) if (probs[i] > 1e-5 && blocked(decode(i))) probs[i] = 0;
        const id = sampleIndex(probs, rng);
        const text = decode(id);
        if (text.includes("\n") || text.startsWith("<|")) break;
        const top = [...probs.keys()].sort((a, b) => probs[b] - probs[a]).slice(0, 3);
        pieces.push({ text, p: round(probs[id]), alts: top.map((i) => ({ text: decode(i), p: round(probs[i]) })) });
        ids.push(id);
        if (pieces.length > 26 && /[.!?]["”]?$/.test(text)) break;
      }
      out.push({ seed, pieces });
      console.log(`${seed}. ${STORY.start}${pieces.map((p) => p.text).join("")}\n`);
    }
    if (saving) writeFileSync("config/demo/stories.json", JSON.stringify(out) + "\n");
  } else {
    const out: Record<string, Awaited<ReturnType<typeof choices>>> = {};
    out[PROSE.id] = await choices(PROSE.prompt, /[^a-z'-]/i);
    for (const ask of COLOR_SCENE.asks) out[ask.id] = await choices(modelPrompt(COLOR_SCENE, ask), /"/);
    for (const ask of LIVES_SCENE.asks) out[ask.id] = await choices(modelPrompt(LIVES_SCENE, ask), /[^0-9a-z.]/i);
    for (const [id, c] of Object.entries(out)) {
      const rest = 1 - c.values.reduce((sum, v) => sum + v.p, 0);
      console.log(
        `${id}: ${c.values.map((v) => `${v.value} ${(v.p * 100).toFixed(1)}%`).join(", ")}, other ${(rest * 100).toFixed(1)}% [${c.others.join(" | ")}]`,
      );
    }
    writeFileSync("config/demo/choices.json", JSON.stringify(out, null, 1) + "\n");
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
