"use client";

import { useState } from "react";
import { PROSE } from "@/config/demo/script";
import { barsFor, choiceFor } from "@/lib/demo";
import SpinBoard from "../SpinBoard";
import SpinnerWheel from "../SpinnerWheel";
import DemoButton from "./DemoButton";
import { useWheel } from "./useWheel";

const CHOICE = choiceFor(PROSE.id);
const BARS = barsFor(CHOICE);

/** One sentence, one blank: the class guesses, then the AI's spinner decides. */
export default function ProseStep() {
  const [shown, setShown] = useState(false);
  const wheel = useWheel(CHOICE);
  const n = wheel.results.length;
  const last = wheel.results[n - 1];

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <p className="text-center text-5xl leading-snug">
        {PROSE.prompt}{" "}
        <b key={n} className="inline-block animate-pop text-brand">
          {last && !wheel.spinning ? last.key : "_____"}
        </b>
      </p>
      {!shown ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-8">
          <p className="text-4xl font-bold">✋ What word comes next?</p>
          <DemoButton onClick={() => setShown(true)}>Show the AI’s spinner</DemoButton>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[5fr_7fr]">
          <div className="flex min-h-0 flex-col items-center gap-4">
            <div className="flex min-h-0 w-full flex-1 items-center justify-center">
              <SpinnerWheel
                bars={BARS}
                rotation={wheel.rotation}
                ms={wheel.ms}
                className="h-full max-h-[26rem] max-w-full"
              />
            </div>
            {wheel.spinning ? (
              <DemoButton quiet onClick={wheel.faster}>
                Faster ⏩
              </DemoButton>
            ) : n === 0 ? (
              <DemoButton onClick={() => wheel.spin(1)}>Spin once ▶</DemoButton>
            ) : n < 10 ? (
              <DemoButton onClick={() => wheel.spin(10 - n)}>Spin {10 - n} more ▶</DemoButton>
            ) : (
              <DemoButton quiet onClick={wheel.clear}>
                Start over
              </DemoButton>
            )}
          </div>
          <div className="min-h-0 rounded-3xl border-4 border-line bg-card p-4">
            <SpinBoard results={n ? wheel.results : null} revealed={n} spins={10} bars={BARS} hideWheel />
          </div>
        </div>
      )}
    </div>
  );
}
