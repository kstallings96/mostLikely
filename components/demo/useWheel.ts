"use client";

import { useEffect, useRef, useState } from "react";
import { barsFor, drawFrom, type Choice } from "@/lib/demo";
import { cryptoRng, type SpinResult } from "@/lib/sample";
import { landingRotation } from "@/lib/wheel";

const FIRST_MS = 2000;
const FASTEST_MS = 550;

/** A wheel that spins one answer at a time: slow at first, then faster. */
export function useWheel(choice: Choice) {
  const [results, setResults] = useState<SpinResult[]>([]);
  const [rotation, setRotation] = useState(0);
  const [ms, setMs] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const at = useRef(0);
  const fast = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);

  function spin(times: number, i = 0) {
    const result = drawFrom(choice, cryptoRng);
    const d = fast.current ? 350 : Math.max(FASTEST_MS, FIRST_MS * Math.pow(0.7, i));
    at.current = landingRotation(barsFor(choice), result.key, at.current, d > 1200 ? 3 : d > 700 ? 2 : 1, Math.random);
    setMs(d);
    setRotation(at.current);
    setSpinning(true);
    timer.current = setTimeout(() => {
      setResults((r) => [...r, result]);
      if (i + 1 < times) timer.current = setTimeout(() => spin(times, i + 1), fast.current ? 80 : 300);
      else {
        fast.current = false;
        setSpinning(false);
      }
    }, d + 80);
  }

  return {
    results,
    rotation,
    ms,
    spinning,
    spin: (times: number) => spin(times),
    faster: () => {
      fast.current = true;
    },
    clear: () => {
      stop();
      fast.current = false;
      setResults([]);
      setSpinning(false);
    },
  };
}
