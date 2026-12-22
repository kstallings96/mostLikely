/** What the demo's code does with each answer the spinner picks. */

/** A canvas fill the browser can't read (the model sometimes makes up colors). */
function isColor(value: string): boolean {
  return typeof CSS === "undefined" || CSS.supports("color", value);
}

export function sliceColor(value: string): string | undefined {
  return isColor(value) ? value : undefined;
}

export function Monster({ color }: { color: string }) {
  const real = isColor(color);
  return (
    <svg viewBox="0 0 100 100" className="h-full max-h-60 w-full" role="img" aria-label={`A ${color} monster`}>
      <g stroke="#1d2433" strokeWidth="3" fill={real ? color : "#d5d5d5"} strokeLinejoin="round">
        <path d="M30 24 L22 6 L42 18Z M70 24 L78 6 L58 18Z" />
        <path d="M14 88 V48 C14 4 86 4 86 48 V88 L74 78 L62 90 L50 78 L38 90 L26 78Z" />
      </g>
      <g stroke="#1d2433" strokeWidth="2.5">
        <circle cx="37" cy="42" r="11" fill="#fff" />
        <circle cx="63" cy="42" r="11" fill="#fff" />
        <path d="M34 62 Q50 74 66 62 L61 70 L56 66 L50 73 L44 66 L39 70Z" fill="#fff" strokeLinejoin="round" />
      </g>
      <circle cx="39" cy="44" r="4.5" fill="#1d2433" />
      <circle cx="61" cy="44" r="4.5" fill="#1d2433" />
      {!real && (
        <text x="50" y="25" textAnchor="middle" fontSize="16" fontWeight="700" fill="#1d2433">
          ?
        </text>
      )}
    </svg>
  );
}

export function Lives({ value }: { value: string }) {
  const n = /^\d+$/.test(value) ? Number(value) : null;
  return (
    <svg viewBox="0 0 100 100" className="h-full max-h-60 w-full" role="img" aria-label={`Lives: ${value}`}>
      <path d="M50 90 C-20 45 15 0 50 28 C85 0 120 45 50 90Z" fill={n === null ? "#d5d5d5" : "#e4572e"} />
      <text x="50" y="62" textAnchor="middle" fontSize={value.length > 2 ? 22 : 40} fontWeight="700" fill="#fff">
        {n ?? "?"}
      </text>
    </svg>
  );
}
