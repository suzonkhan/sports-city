"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Time left on the hold. The server decides when it has really run out. */
export function Countdown({
  expiresAt,
  secondsLeft,
}: {
  expiresAt: number;
  secondsLeft: number;
}) {
  const router = useRouter();
  const [left, setLeft] = useState(secondsLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      const next = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setLeft(next);
      if (next === 0) {
        clearInterval(timer);
        router.refresh();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAt, router]);

  return (
    <p className="text-sm">
      Held for you for{" "}
      <span role="timer" className="font-bold tabular-nums">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
      </span>
    </p>
  );
}
