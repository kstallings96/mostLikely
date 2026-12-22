"use client";

import { useEffect, useState } from "react";
import { STORY } from "@/config/demo/script";
import stories from "@/config/demo/stories.json";
import { pct } from "@/lib/format";
import DemoButton from "./DemoButton";

const PIECE_MS = 260;
const LONG_SHOT = 0.1;

/** Keep spinning: the AI writes a story one piece at a time, then another from the same start. */
export default function StoryStep() {
  /** Pieces written so far, one entry per story started. */
  const [written, setWritten] = useState<number[]>([]);
  const current = written.length - 1;
  const busy = current >= 0 && written[current] < stories[current].pieces.length;

  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setWritten((w) => w.map((n, i) => (i === w.length - 1 ? n + 1 : n))), PIECE_MS);
    return () => clearTimeout(t);
  }, [busy, written]);

  const piece = busy ? stories[current].pieces[Math.max(0, written[current] - 1)] : null;

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <p className="text-center text-4xl font-bold">Now it keeps going, one piece at a time.</p>
      <div className="grid min-h-0 flex-1 auto-cols-fr grid-flow-row gap-4 lg:grid-flow-col">
        {(written.length ? written : [0]).map((n, i) => (
          <div
            key={i}
            className="min-h-0 overflow-y-auto rounded-3xl border-4 border-line bg-card p-6 text-3xl leading-relaxed"
          >
            <b>{STORY.start}</b>
            {stories[i].pieces.slice(0, n).map((p, j) => (
              <span key={j}>
                {p.text.startsWith(" ") && " "}
                <span className={p.p < LONG_SHOT ? "rounded bg-sun/50" : ""}>{p.text.trimStart()}</span>
              </span>
            ))}
            {(i === current ? busy : !written.length) && <span className="font-bold text-brand"> ▍</span>}
          </div>
        ))}
      </div>
      <div className="flex min-h-20 items-center justify-center gap-4">
        {piece ? (
          <>
            <span className="text-2xl text-muted">Top choices:</span>
            {piece.alts.map((a) => (
              <span
                key={a.text}
                className={`rounded-2xl border-4 px-4 py-2 text-2xl ${a.text === piece.text ? "border-brand bg-brand-soft font-bold" : "border-line"}`}
              >
                {a.text.trim() || "␣"} {pct(a.p)}
              </span>
            ))}
            <DemoButton
              quiet
              onClick={() => setWritten((w) => w.map((n, i) => (i === current ? stories[i].pieces.length : n)))}
            >
              Skip ⏩
            </DemoButton>
          </>
        ) : (
          <>
            {written.length > 0 && (
              <span className="text-2xl">
                <span className="rounded bg-sun/50 px-2">Yellow</span> = a long shot
              </span>
            )}
            {written.length < stories.length && (
              <DemoButton onClick={() => setWritten([...written, 0])}>
                {written.length ? "Same start, write again ▶" : "Write a story ▶"}
              </DemoButton>
            )}
          </>
        )}
      </div>
    </div>
  );
}
