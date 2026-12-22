"use client";

import { useState } from "react";
import type { CodeScene } from "@/config/demo/script";
import { barsFor, choiceFor, tally } from "@/lib/demo";
import { OTHER_WORDS_KEY } from "@/lib/normalize";
import type { SpinResult } from "@/lib/sample";
import SpinnerWheel from "../SpinnerWheel";
import DemoButton from "./DemoButton";
import { useWheel } from "./useWheel";

/**
 * Code is words too: the same spinner fills a blank in a game's code, and
 * each answer is run. Changing the request changes the spinner.
 */
export default function CodeStep({
  scene,
  title,
  preview,
  sliceColors,
  sliceName = (value) => value,
  summary,
}: {
  scene: CodeScene;
  title: string;
  /** Draws what the code would do with this answer. */
  preview: (value: string) => React.ReactNode;
  sliceColors?: (value: string) => string | undefined;
  /** Label for a slice, e.g. "3" → "3 lives". */
  sliceName?: (value: string) => string;
  summary?: (results: SpinResult[]) => string;
}) {
  const [askId, setAskId] = useState(scene.asks[0].id);
  const ask = scene.asks.find((a) => a.id === askId)!;
  const choice = choiceFor(ask.id);
  const wheel = useWheel(choice);
  const bars = barsFor(choice);
  const n = wheel.results.length;
  const landed = wheel.spinning ? null : wheel.results[n - 1];
  const [before, afterDetail] = ask.detail ? ask.request.split(ask.detail) : [ask.request, ""];

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <p className="text-center text-4xl font-bold">{title}</p>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex min-h-0 flex-col gap-3">
          <div className="rounded-3xl bg-brand-soft p-4 text-2xl">
            <span className="text-lg text-muted">The request</span>
            <p className="font-bold">
              “{before}
              {ask.detail && (
                <span className="underline decoration-sun decoration-4 underline-offset-4">{ask.detail}</span>
              )}
              {afterDetail}”
            </p>
          </div>
          {scene.asks.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {scene.asks.map((a) => (
                <button
                  key={a.id}
                  aria-pressed={a.id === askId}
                  onClick={() => {
                    wheel.clear();
                    setAskId(a.id);
                  }}
                  className={`rounded-full border-4 px-4 py-1 text-xl font-bold ${
                    a.id === askId ? "border-brand bg-brand text-white" : "border-line bg-card"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          )}
          <pre className="min-h-0 flex-1 overflow-auto rounded-3xl bg-ink p-5 font-mono text-2xl leading-relaxed text-white">
            {scene.code}
            {scene.code.endsWith("=") && " "}
            <span key={n} className="inline-block animate-pop rounded bg-sun px-2 font-bold text-ink">
              {landed ? landed.key : "_____"}
            </span>
            {scene.after}
          </pre>
        </div>

        <div className="flex min-h-0 flex-col gap-3">
          <div className="grid min-h-0 flex-1 grid-cols-2 items-center gap-4">
            <div className="flex h-full min-h-0 items-center justify-center">
              <SpinnerWheel
                bars={bars}
                rotation={wheel.rotation}
                ms={wheel.ms}
                colorOf={sliceColors}
                labelOf={(key) => (key === OTHER_WORDS_KEY ? "other" : sliceName(key))}
                className="h-full max-h-[20rem] max-w-full"
              />
            </div>
            <div key={n} className="flex h-full min-h-0 animate-pop items-center justify-center">
              {landed ? (
                preview(landed.key)
              ) : (
                <span className="text-center text-2xl text-muted">Spin to run the code</span>
              )}
            </div>
          </div>
          <div className="rounded-3xl border-4 border-line bg-card p-3">
            <div className="grid grid-cols-10 gap-1">
              {Array.from({ length: 10 }, (_, i) => (
                <div
                  key={i}
                  className="flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-paper"
                >
                  {wheel.results[i] && preview(wheel.results[i].key)}
                </div>
              ))}
            </div>
            <p className="mt-2 min-h-8 text-center text-xl font-bold" aria-live="polite">
              {n > 0 && !wheel.spinning && (summary ?? tally)(wheel.results)}
            </p>
          </div>
          <div className="flex justify-center gap-3">
            {wheel.spinning ? (
              <DemoButton quiet onClick={wheel.faster}>
                Faster ⏩
              </DemoButton>
            ) : n < 10 ? (
              <>
                {n === 0 && <DemoButton onClick={() => wheel.spin(1)}>Spin once ▶</DemoButton>}
                <DemoButton quiet={n === 0} onClick={() => wheel.spin(10 - n)}>
                  Spin {10 - n}
                  {n > 0 && " more"} ▶
                </DemoButton>
              </>
            ) : (
              <DemoButton quiet onClick={wheel.clear}>
                Start over
              </DemoButton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
