/** ProgressProof mark: stacked layers with a verified check (recreated as SVG from the supplied logo). */
export function LogoMark({ size = 36, onDark = false }: { size?: number; onDark?: boolean }) {
  const base = onDark ? "#f7f7f7" : "#1b1b1b";
  const tick = onDark ? "#1b1b1b" : "#ffffff";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <path d="M50 4 94 26v14L50 62 6 40V26L50 4Z" fill={base} />
      <path d="m30 33 14 12 26-21" stroke={tick} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -1)" />
      <path d="M6 48 50 70l44-22v14L50 84 6 62V48Z" fill="#e5f100" />
      <path d="M6 70 50 92l44-22v14L50 106 6 84V70Z" fill={base} transform="translate(0 -8)" />
    </svg>
  );
}

export function Logo({ onDark = false, size = 34 }: { onDark?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label="ProgressProof">
      <LogoMark size={size} onDark={onDark} />
      <span className="font-display text-[1.35rem] font-medium tracking-tight leading-none">
        Progress<span className={onDark ? "text-accent" : "text-ink"}>Proof</span>
      </span>
    </span>
  );
}
