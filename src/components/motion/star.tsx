/** The churro nozzle cross-section: an 8-point star with soft ridges. */
function starPath(points = 8, outer = 50, inner = 38) {
  const step = Math.PI / points;
  const at = (r: number, a: number) =>
    `${(50 + r * Math.sin(a)).toFixed(2)} ${(50 - r * Math.cos(a)).toFixed(2)}`;
  let d = `M ${at(inner, -step)}`;
  for (let i = 0; i < points; i++) {
    const a = i * 2 * step;
    d += ` Q ${at(outer * 1.08, a)} ${at(inner, a + step)}`;
  }
  return `${d} Z`;
}

const path = starPath();

export function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className} fill="currentColor">
      <path d={path} />
    </svg>
  );
}
