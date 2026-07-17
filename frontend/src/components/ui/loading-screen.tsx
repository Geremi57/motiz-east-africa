import { useEffect, useState } from "react";

const messages = [
  "Starting your engine...",
  "Preparing your garage...",
  "Checking the toolkit...",
  "Almost ready...",
];

export function LoadingScreen() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((i) => (i + 1) % messages.length);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background">
      <div className="relative h-64 w-64">
        <svg
          viewBox="0 0 300 300"
          className="absolute inset-0"
        >
          {/* Gear */}

          <circle
            cx="150"
            cy="150"
            r="105"
            fill="none"
            stroke="#f97316"
            strokeWidth="10"
            opacity="0.25"
          />

          {/* Tick marks */}

          {Array.from({ length: 13 }).map((_, i) => {
            const angle = -120 + i * 20;

            const rad = (angle * Math.PI) / 180;

            const x1 = 150 + Math.cos(rad) * 82;
            const y1 = 150 + Math.sin(rad) * 82;

            const x2 = 150 + Math.cos(rad) * 95;
            const y2 = 150 + Math.sin(rad) * 95;

            // return (
            //   <line
            //     key={i}
            //     x1={x1}
            //     y1={y1}
            //     x2={x2}
            //     y2={y2}
            //     stroke="#f97316"
            //     strokeWidth={3}
            //     opacity={0.6}
            //   />
            // );
          })}

          {/* Needle */}

          <g className="speedometer-needle">
            <line
              x1="150"
              y1="150"
              x2="150"
              y2="75"
              stroke="#f97316"
              strokeWidth="6"
              strokeLinecap="round"
            />

            <circle
              cx="150"
              cy="150"
              r="9"
              fill="#f97316"
            />
          </g>
        </svg>
      </div>

      <h1 className="mt-2 font-display text-4xl tracking-wider text-primary">
        MotiZ
      </h1>

      <p className="mt-3 text-muted-foreground animate-pulse">
        {messages[messageIndex]}
      </p>
    </div>
  );
}