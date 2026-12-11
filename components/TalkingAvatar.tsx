"use client";
// Makes the existing avatar talk: draws the still pose on a canvas, then opens the mouth by drawing the
// mouth interior and sliding the lower lip and chin down in thin strips, driven by the live audio level.
import { useEffect, useRef } from "react";

const SEAM = 277, CX = 400, HALF = 40;       // lip line and mouth size, in avatar-still.webp pixels (800x480)
const JAW = { x: 336, y: 277, w: 128, h: 69 }; // where avatar-jaw.webp was cut from

export default function TalkingAvatar({ level, label }: { level: () => number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, g = cv.getContext("2d")!;
    const still = new Image(), jaw = new Image();
    still.src = "/avatar-still.webp"; jaw.src = "/avatar-jaw.webp";
    let raf = 0, t0 = performance.now();
    const lens = (half: number, up: number, down: number) => {
      g.beginPath();
      for (let i = 0; i <= 24; i++) { const x = CX - half + (2 * half * i) / 24, k = 1 - ((x - CX) / half) ** 2; g[i ? "lineTo" : "moveTo"](x, SEAM - 1 - up * k); }
      for (let i = 24; i >= 0; i--) { const x = CX - half + (2 * half * i) / 24, k = Math.max(0, 1 - ((x - CX) / half) ** 2); g.lineTo(x, SEAM + down * k ** 0.8); }
      g.closePath();
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!still.complete || !jaw.complete || !still.naturalWidth) return;
      // a little jitter so long vowels don't look frozen
      const a = Math.min(1, level() * (0.9 + 0.1 * Math.sin((now - t0) / 45)));
      g.clearRect(0, 0, 800, 480);
      g.drawImage(still, 0, 0, 800, 480);
      if (a < 0.03) return;
      const sh = a * 14;
      g.fillStyle = "#461a1c"; lens(HALF, a * 1.2, sh + 1); g.fill();
      if (a > 0.2) {
        g.fillStyle = "rgba(226,216,208,.85)";
        g.beginPath();
        for (let i = 0; i <= 16; i++) { const x = CX - 26 + (52 * i) / 16, k = 1 - ((x - CX) / 26) ** 2; g[i ? "lineTo" : "moveTo"](x, SEAM - 1 - a * 1.2 * k); }
        for (let i = 16; i >= 0; i--) { const x = CX - 26 + (52 * i) / 16, k = 1 - ((x - CX) / 26) ** 2; g.lineTo(x, SEAM + (1 + a * 1.8) * k); }
        g.fill();
      }
      // lower lip + chin, 2px strips: full drop under the mouth, tapering toward the jaw line
      for (let x0 = 0; x0 < JAW.w; x0 += 2) {
        const x = JAW.x + x0 + 1, d = Math.abs(x - CX);
        const k = Math.max(0, 1 - ((x - CX) / (HALF + 4)) ** 2);
        const off = d < HALF + 4 ? sh * (0.55 + 0.45 * k) : sh * 0.55 * Math.max(0, 1 - (d - HALF - 4) / 20);
        g.drawImage(jaw, x0, 0, 2, JAW.h, JAW.x + x0, JAW.y + Math.round(off), 2, JAW.h);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [level]);
  return <canvas id="avimg" ref={ref} width={800} height={480} role="img" aria-label={label} />;
}
