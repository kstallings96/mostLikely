export default function DemoButton({
  onClick,
  children,
  quiet = false,
  disabled = false,
}: {
  onClick: () => void;
  children: React.ReactNode;
  quiet?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-2xl px-6 py-3 text-2xl font-bold active:translate-y-1 disabled:opacity-40 ${
        quiet ? "border-4 border-line bg-card" : "bg-sun text-ink shadow-[0_5px_0_#c98500] active:shadow-none"
      }`}
    >
      {children}
    </button>
  );
}
