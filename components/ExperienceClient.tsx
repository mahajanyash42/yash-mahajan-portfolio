"use client";
import { useEffect, useState } from "react";
import { SPANS } from "@/data/site";
import { ToolChip } from "@/components/ToolChip";

const MO = 38; // Dec 2023 → Jan 2027
const mi = (y: number, m: number) => (y - 2023) * 12 + m - 12;
const pct = (x: number) => (x / MO) * 100 + "%";
const YEARS: [number, number][] = [[2024, mi(2024, 1)], [2025, mi(2025, 1)], [2026, mi(2026, 1)], [2027, mi(2027, 1)]];

export default function ExperienceClient() {
  const [sel, setSel] = useState("compass");
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    const fromHash = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (SPANS.some((s) => s.id === h)) {
        setSel(h);
        document.getElementById("insp")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };
    fromHash();
    addEventListener("hashchange", fromHash);
    return () => removeEventListener("hashchange", fromHash);
  }, []);
  const p = SPANS.find((s) => s.id === sel)!;
  const status = p.running ? "● running" : p.kind === "acad" ? "◐ in progress" : "✓ completed";

  return (
    <>
      <div className="wf">
        <div className="wf-h"><span>career.run() · Dec 2023 → now</span><button type="button" className="rp" onClick={() => setReplay((x) => x + 1)}>Replay</button></div>
        <div className="wf-b" key={replay}>
          <div className="axis" style={{ gridRow: 1 }}>{YEARS.map(([y, i]) => <span key={y} style={{ left: pct(i) }}>{y}</span>)}</div>
          {SPANS.map((s, i) => {
            const st = mi(...s.start), en = mi(...s.end) + 1;
            return (
              <div key={s.id} className={"lane" + (s.id === sel ? " sel" : "")} id={s.id} role="button" tabIndex={0} aria-label={`${s.name} at ${s.org}`}
                onClick={() => setSel(s.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(s.id); } }}>
                <div className="lab" style={{ gridRow: i + 2, gridColumn: 1 }}>
                  <i className={"st" + (s.running ? " live" : "")} />
                  <div><b>{s.name}</b><small>{s.org} · {s.when}</small></div>
                </div>
                <div className="trk" style={{ gridRow: i + 2, gridColumn: 2 }}>
                  <div className={"bar" + (s.kind === "acad" ? " acad" : "") + (s.running ? " live" : "")} style={{ left: pct(st), width: pct(en - st), animationDelay: i * 0.12 + "s" }}>
                    {en - st > 4 ? s.short : ""}
                  </div>
                </div>
              </div>
            );
          })}
          <div className="over" style={{ gridRow: `2 / span ${SPANS.length}` }}>
            <div className="par" style={{ left: pct(mi(2026, 6)), width: pct(3) }}><span>4 in parallel</span></div>
            <div className="now" style={{ left: pct(mi(2026, 12) + 0.2) }}><span>now</span></div>
          </div>
        </div>
      </div>

      <div className="insp" id="insp" aria-live="polite">
        <div className="insp-top"><span>span <b>{p.id}.{p.kind === "acad" ? "degree" : "role"}</b></span><span className={p.running ? "rn" : "ok"}>{status} · {p.dur}</span></div>
        <div className="insp-b">
          <div className="insp-l">
            <h3>{p.name}</h3>
            <span className="org">{p.org}</span>
            <dl className="kv">
              <dt>when</dt><dd>{p.when}</dd>
              <dt>context</dt><dd>{p.ctx}</dd>
              <dt>tools</dt><dd><div className="tags">{p.tools.map((t) => <ToolChip key={t} t={t} />)}</div></dd>
            </dl>
          </div>
          <div className="insp-r">
            <h4>{"// outputs"}</h4>
            <ul className="outs">{p.outs.map((o) => <li key={o} dangerouslySetInnerHTML={{ __html: o }} />)}</ul>
          </div>
        </div>
      </div>
    </>
  );
}
