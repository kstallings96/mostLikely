"use client";

import { useEffect, useState } from "react";
import { COLOR_SCENE, LIVES_SCENE, NOTES } from "@/config/demo/script";
import { countOf } from "@/lib/demo";
import CodeStep from "./CodeStep";
import { Lives, Monster, sliceColor } from "./previews";
import ProseStep from "./ProseStep";
import StoryStep from "./StoryStep";

const STEPS = [
  { id: "intro", name: "Start", view: () => <Intro /> },
  { id: "prose", name: "One word", view: () => <ProseStep /> },
  { id: "story", name: "A story", view: () => <StoryStep /> },
  {
    id: "color",
    name: "Code",
    view: () => (
      <CodeStep
        scene={COLOR_SCENE}
        title="Code is words too."
        preview={(v) => <Monster color={v} />}
        sliceColors={sliceColor}
      />
    ),
  },
  {
    id: "lives",
    name: "Check it",
    view: () => (
      <CodeStep
        scene={LIVES_SCENE}
        title="Did the AI follow the request?"
        preview={(v) => <Lives value={v} />}
        sliceName={(v) => (v === "1" ? "1 life" : `${v} lives`)}
        summary={(r) => `The request said 1 life. The AI wrote 1 in ${countOf(r, "1")} of ${r.length} spins.`}
      />
    ),
  },
  { id: "wrap", name: "So…", view: () => <Wrap /> },
];

/** The teacher-run demo: one screen per step, with arrow keys and hidden notes. */
export default function Demo() {
  const [step, setStep] = useState(0);
  const [notes, setNotes] = useState(false);
  const { id, view } = STEPS[step];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") setStep((s) => Math.min(STEPS.length - 1, s + 1));
      else if (e.key === "ArrowLeft" || e.key === "PageUp") setStep((s) => Math.max(0, s - 1));
      else if (e.key.toLowerCase() === "n") setNotes((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-dvh min-h-[600px] flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b-2 border-line bg-card px-4">
        <span className="mr-2 text-2xl font-bold text-brand">Next Word</span>
        {STEPS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setStep(i)}
            aria-current={i === step ? "step" : undefined}
            className={`rounded-full px-3 py-1 text-base font-bold ${i === step ? "bg-brand text-white" : "bg-brand-soft/60 text-muted"}`}
          >
            {s.name}
          </button>
        ))}
        <button
          onClick={() => setNotes(!notes)}
          aria-pressed={notes}
          className="ml-auto rounded-xl px-3 py-1 text-base text-muted"
        >
          Notes (N)
        </button>
        <button
          onClick={() => setStep(step - 1)}
          disabled={step === 0}
          className="rounded-xl border-2 border-line px-4 py-1 text-lg font-bold disabled:opacity-40"
        >
          ← Back
        </button>
        <button
          onClick={() => setStep(step + 1)}
          disabled={step === STEPS.length - 1}
          className="rounded-xl bg-brand px-4 py-1 text-lg font-bold text-white disabled:opacity-40"
        >
          Next →
        </button>
      </header>
      <main key={id} className="min-h-0 flex-1 overflow-y-auto p-4">
        {view()}
      </main>
      {notes && (
        <aside className="shrink-0 border-t-4 border-sun bg-sun-soft px-6 py-3 text-lg">
          <b>About {NOTES[id].minutes}</b>
          <ul className="list-disc pl-6">
            {NOTES[id].say.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}

function Intro() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-10 text-center">
      <h1 className="text-6xl font-bold text-brand">How does a chatbot write?</h1>
      <div className="grid w-full max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-3xl border-4 border-line bg-card p-8">
          <p className="text-3xl font-bold">🍎 Snack Assistant</p>
          <p className="mt-3 text-3xl">
            picked 1 of <b className="text-brand">6</b> snacks
          </p>
        </div>
        <div className="rounded-3xl border-4 border-brand bg-card p-8">
          <p className="text-3xl font-bold">💬 A chatbot</p>
          <p className="mt-3 text-3xl">
            picks 1 of over <b className="text-brand">100,000</b> word pieces. Then again. And again.
          </p>
        </div>
      </div>
    </div>
  );
}

function Wrap() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 text-4xl leading-snug">
      <p>
        🎡 AI writes stories <b>and code</b> one piece at a time.
      </p>
      <p>
        🤷 You didn’t say? <b>It picks what’s common.</b>
      </p>
      <p>
        🔍 You did say? <b>Check it anyway.</b>
      </p>
    </div>
  );
}
