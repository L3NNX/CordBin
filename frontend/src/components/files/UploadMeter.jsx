import { useEffect, useRef, useState } from "react";
import { Progress } from "../ui/progress";

export default function UploadMeter({ value, label, paused = false, pace = 0, indicatorClassName, children }) {
  const [display, setDisplay] = useState(value);
  const position = useRef(value);

  useEffect(() => {
    if (paused || position.current === value) return;
    const start = position.current;
    const since = performance.now();
    let last = since;
    let frame;

    function paint(now) {
      const elapsed = Math.max(0, now - last);
      last = now;
      const remaining = value - position.current;
      if (document.hidden || remaining < 0.005) {
        position.current = value;
      } else if (value === 100) {
        // Finish promptly even when the entire request took only a few frames.
        const fraction = Math.max(0, Math.min(1, (now - since) / 400));
        position.current = start + (100 - start) * fraction;
      } else {
        // Ease into the measured byte ceiling if the server takes longer than expected.
        const speed = Math.min(0.04, Math.max(pace, remaining / 2000));
        const step = Math.min(speed * elapsed, remaining * (1 - Math.exp(-elapsed / 550)));
        position.current += Math.min(1, step);
      }
      setDisplay(position.current);
      if (position.current !== value) frame = requestAnimationFrame(paint);
    }

    frame = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(frame);
  }, [value, paused, pace]);

  return (
    <div>
      <div className="flex min-w-0 items-baseline justify-between gap-2">
        {children}
        <span aria-hidden="true" className="ml-auto shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">{Math.floor(display)}%</span>
      </div>
      <Progress className="mt-1.5" aria-label={label} value={display} aria-valuetext={`${Math.floor(display)}%`}
        indicatorClassName={indicatorClassName} />
    </div>
  );
}
