/**
 * The /demo page: a teacher-run, ~10 minute "how AI writes" demo for the
 * projector. Edit the words here freely. After changing any `prompt`, `start`
 * or `code`, run `npm run build-demo` to ask the model for new chances.
 */

/** The model behind every number on /demo. It writes both prose and code. */
export const DEMO_MODEL = "onnx-community/Qwen2.5-Coder-0.5B-Instruct";

export const PROSE = {
  id: "walk",
  prompt: "Every day I walk my",
};

export const STORY = {
  start: "One day, a little monster found a",
  /**
   * Which of the model's stories to show. They are unedited, but hand-picked:
   * run `npm run build-demo -- candidates` to read others (some are grim).
   */
  seeds: [2, 7, 1],
};

const COLOR_CODE = `function setup() {
  createCanvas(400, 400);
}

function drawMonster() {
  fill("`;

const LIVES_CODE = `let score = 0;
let lives =`;

export interface CodeAsk {
  id: string;
  /** Short button label. */
  label: string;
  /** What the class "typed". The model sees it as a comment above the code. */
  request: string;
  /** The part of the request to underline. */
  detail?: string;
}

export interface CodeScene {
  id: string;
  /** Code so far. The model fills in what comes right after it. */
  code: string;
  /** Text that closes the blank on screen. */
  after: string;
  asks: CodeAsk[];
}

export const COLOR_SCENE: CodeScene = {
  id: "color",
  code: COLOR_CODE,
  after: `");`,
  asks: [
    { id: "plain", label: "a monster", request: "Make a game with a monster" },
    { id: "purple", label: "a purple monster", request: "Make a game with a purple monster", detail: "purple" },
    {
      id: "swamp",
      label: "a slimy swamp monster",
      request: "Make a game with a slimy swamp monster",
      detail: "slimy swamp",
    },
  ],
};

export const LIVES_SCENE: CodeScene = {
  id: "lives",
  code: LIVES_CODE,
  after: ";",
  asks: [
    {
      id: "one-life",
      label: "one life",
      request: "Make a very hard monster game. The player only gets one life.",
      detail: "only gets one life",
    },
  ],
};

/** Exactly what the model reads: the request as a comment, then the code. */
export function modelPrompt(scene: CodeScene, ask: CodeAsk): string {
  return `// ${ask.request}\n${scene.code}`;
}

/** Teacher notes, shown with the N key or the Notes button. */
export const NOTES: Record<string, { minutes: string; say: string[] }> = {
  intro: {
    minutes: "1 min",
    say: [
      "Snack Assistant learned from examples, then picked 1 of 6 snacks.",
      "A chatbot does the same kind of thing, with far more choices, again and again.",
    ],
  },
  prose: {
    minutes: "2 min",
    say: [
      "Ask: what word comes next? Take a few answers and a show of hands.",
      "Show the spinner. Did the class agree with it?",
      "Spin once, then 9 more. Ask: why wasn't it the same word every time?",
    ],
  },
  story: {
    minutes: "2 min",
    say: [
      "Same start, two stories. Yellow words were long shots.",
      "Ask: did the AI plan this story? (No. One piece at a time.)",
      "The AI wrote these ahead of time. We picked which ones to show, but changed no words.",
    ],
  },
  color: {
    minutes: "3 min",
    say: [
      "Code is words too. The blank is a color.",
      "Spin the plain request. Ask: who decided the color?",
      "Switch to purple. Ask: what changed the spinner?",
      "Switch to slimy swamp. What did you imagine? What did the AI pick?",
    ],
  },
  lives: {
    minutes: "2 min",
    say: [
      "Read the request aloud. How many lives should it be?",
      "Spin 10. The AI often writes the common number anyway.",
      "Ask: would you have caught that?",
    ],
  },
  wrap: { minutes: "30 sec", say: ["Tomorrow in bugHunters, you check AI-written code against the request."] },
};
