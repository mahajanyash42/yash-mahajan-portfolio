"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// Animated architecture diagram: stages light up left to right.
export default function ArchFlow({ arch }: { arch: string[][] }) {
  const [step, setStep] = useState(-1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const play = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStep(-1);
    arch.forEach((_, i) => {
      timers.current.push(setTimeout(() => setStep(i * 2), 350 + i * 560));
      timers.current.push(setTimeout(() => setStep(i * 2 + 1), 350 + i * 560 + 520));
    });
  }, [arch]);
  useEffect(() => { play(); const t = timers.current; return () => t.forEach(clearTimeout); }, [play]);

  const state = (i: number) => (step >= i * 2 + 1 ? "nd done" : step === i * 2 ? "nd on" : "nd");
  return (
    <div className="arch">
      <div className="arch-h"><span>Architecture</span><button type="button" className="rp" onClick={play}>Replay</button></div>
      <div className="flow">
        {arch.map((g, i) => (
          <div key={i} style={{ display: "contents" }}>
            {i > 0 && <div className={"ar" + (step >= i * 2 ? " done" : "")} />}
            <div className="astage">
              {g.map((n) => {
                const [b, sp] = n.split("|");
                return <div key={n} className={state(i)}><b>{b}</b>{sp && <span>{sp}</span>}</div>;
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
