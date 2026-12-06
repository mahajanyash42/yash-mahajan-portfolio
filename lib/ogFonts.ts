import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Static font files for the generated share images (the image renderer can't read variable woff2).
export async function ogFonts() {
  const f = (n: string) => readFile(join(process.cwd(), "assets/og", n));
  const [fraunces, inst4, inst6, mono] = await Promise.all([
    f("fraunces-latin-800-normal.woff"), f("instrument-sans-latin-400-normal.woff"),
    f("instrument-sans-latin-600-normal.woff"), f("jetbrains-mono-latin-500-normal.woff"),
  ]);
  return [
    { name: "Fraunces", data: fraunces, weight: 800 as const, style: "normal" as const },
    { name: "Instrument Sans", data: inst4, weight: 400 as const, style: "normal" as const },
    { name: "Instrument Sans", data: inst6, weight: 600 as const, style: "normal" as const },
    { name: "JetBrains Mono", data: mono, weight: 500 as const, style: "normal" as const },
  ];
}
