/** Chocolate drip edge. Hangs below whatever it is attached to; color comes from `currentColor`. */
export function Drip({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 90"
      preserveAspectRatio="none"
      aria-hidden
      className={`block w-full ${className}`}
      fill="currentColor"
    >
      <path d="M0 0H1200V18C1170 18 1166 58 1140 58S1110 20 1080 20C1050 20 1052 34 1020 34S990 14 960 14C920 14 926 84 890 84S860 18 820 18C790 18 792 42 762 42S734 16 700 16C670 16 668 66 640 66S610 22 575 22C545 22 548 36 515 36S485 12 450 12C410 12 418 88 380 88S345 20 310 20C280 20 282 48 250 48S222 16 190 16C160 16 160 70 130 70S100 18 70 18C45 18 40 38 20 38S0 26 0 26Z" />
    </svg>
  );
}
