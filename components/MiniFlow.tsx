"use client";
// Tiny animated architecture preview used on project cards.
export default function MiniFlow({ arch, k }: { arch: string[][]; k: number }) {
  const W = 300, H = 92, n = arch.length;
  const pos = arch.map((g, i) => g.map((_, j) => [18 + (i * (W - 36)) / Math.max(1, n - 1), H / 2 + (j - (g.length - 1) / 2) * (g.length > 3 ? 18 : 26)] as const));
  const step = k % (n + 2);
  const edges: { d: string; s: number }[] = [];
  for (let i = 0; i < n - 1; i++)
    for (const a of pos[i])
      for (const b of pos[i + 1]) {
        const mx = (a[0] + b[0]) / 2;
        edges.push({ d: `M${a[0]} ${a[1]} C${mx} ${a[1]} ${mx} ${b[1]} ${b[0]} ${b[1]}`, s: i });
      }
  const stage = step < n ? arch[step] : null;
  const label = stage ? stage.map((x) => x.split("|")[0]).join(" / ") : "";
  const detail = stage ? stage.map((x) => x.split("|")[1]).find(Boolean) : "";
  return (
    <div className="pv" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
        {edges.map((e, i) => (
          <path key={i} className={"e" + (e.s === step - 1 ? " o" : e.s < step - 1 ? " d" : "")} d={e.d} />
        ))}
        {pos.map((g, i) => g.map(([x, y], j) => (
          <circle key={i + "-" + j} className={"n" + (i === step ? " o" : i < step ? " d" : "")} cx={x} cy={y} r={6.5} />
        )))}
      </svg>
      <div className="pvcap">
        {stage ? (<><b>step {step + 1}/{n}</b> · {label}{detail ? " — " + detail : ""}</>) : (<><b>✓ done</b> · {arch[n - 1][0].split("|")[0]}</>)}
      </div>
    </div>
  );
}
