import { useEffect, useState } from "react";

interface UseSimulatedProgressOptions {
  active: boolean;
  success: boolean;
}

/** Soft progress while a long request runs; snaps to 100% on success. */
export function useSimulatedProgress({
  active,
  success,
}: UseSimulatedProgressOptions): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (success) {
      setProgress(100);
      return;
    }

    if (!active) {
      setProgress(0);
      return;
    }

    setProgress(8);
    const id = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) return prev;
        const step = prev < 40 ? 7 : prev < 70 ? 4 : 2;
        return Math.min(92, prev + step);
      });
    }, 450);

    return () => window.clearInterval(id);
  }, [active, success]);

  return progress;
}
