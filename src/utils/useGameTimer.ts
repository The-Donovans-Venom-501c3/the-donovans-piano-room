import { useEffect, useState } from "react";

// Counts the seconds a game has been played.
// running: the clock ticks only while this is true (false while paused or a modal is open)
export function useGameTimer(running: boolean) {
  const [seconds, setSeconds] = useState<number>(0);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [running]);

  return [seconds, setSeconds] as const;
}

// Formats a number of seconds as mm:ss for the timer display, e.g. 75 → "01:15"
export function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}
