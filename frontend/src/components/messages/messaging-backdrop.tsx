const sprayDots = [
  [12, 18, 1.6],
  [34, 9, 1],
  [57, 22, 2.1],
  [76, 7, 0.9],
  [92, 28, 1.4],
  [110, 14, 0.8],
  [129, 31, 1.7],
  [148, 11, 1.1],
  [166, 24, 1.9],
  [186, 9, 0.8],
  [47, 48, 0.9],
  [81, 58, 1.5],
  [120, 52, 0.8],
  [158, 61, 1.2],
  [181, 44, 1.6],
] as const;

export function MessagingBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-[0.14]" />

      <div className="absolute -left-40 -top-32 h-[30rem] w-[30rem] rounded-full bg-primary/[0.08] blur-3xl" />
      <div className="absolute -bottom-40 -right-28 h-[32rem] w-[32rem] rounded-full bg-primary/[0.05] blur-3xl" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <span className="text-outline absolute -bottom-16 -left-4 select-none font-display text-[24vw] leading-none opacity-40">
        MOTIZ
      </span>

      <svg
        viewBox="0 0 720 320"
        fill="none"
        className="absolute -bottom-24 -left-20 w-[42rem] max-w-[80vw] text-foreground/[0.055]"
      >
        <path
          d="M-28 246C120 74 356 44 748 212"
          stroke="currentColor"
          strokeWidth="46"
          strokeLinecap="round"
          strokeDasharray="12 20"
        />
        <path
          d="M-12 292C154 142 392 112 764 268"
          stroke="currentColor"
          strokeWidth="18"
          strokeLinecap="round"
          strokeDasharray="8 15"
          opacity="0.7"
        />
      </svg>

      <svg
        viewBox="0 0 200 200"
        fill="none"
        className="absolute -right-10 top-4 w-52 text-primary/[0.08] sm:w-64"
      >
        <circle cx="100" cy="100" r="72" stroke="currentColor" strokeWidth="1.5" />
        <circle
          cx="100"
          cy="100"
          r="55"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="3 9"
        />
        <circle cx="100" cy="100" r="18" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="7" stroke="currentColor" strokeWidth="1.5" />
        {Array.from({ length: 18 }).map((_, index) => (
          <line
            key={index}
            x1="100"
            y1="28"
            x2="100"
            y2="43"
            stroke="currentColor"
            strokeWidth="1.5"
            transform={`rotate(${index * 20} 100 100)`}
          />
        ))}
        <path
          d="M100 18v14M182 100h-14M100 182v-14M18 100h14"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>

      <svg
        viewBox="0 0 220 76"
        className="absolute right-6 top-10 hidden w-56 text-primary/[0.11] sm:block"
      >
        {sprayDots.map(([cx, cy, r], index) => (
          <circle key={index} cx={cx} cy={cy} r={r} fill="currentColor" />
        ))}
      </svg>

      <div className="hazard-stripe absolute -left-10 bottom-16 h-1 w-40 -rotate-12 opacity-15" />
    </div>
  );
}
