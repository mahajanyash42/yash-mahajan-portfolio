"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PROJECTS, CATEGORY, SITE, type Category } from "@/data/site";
import { ToolChip, Logo, TNAME, hasTool } from "@/components/ToolChip";
import MiniFlow from "@/components/MiniFlow";

const BELT = ["python", "sql", "langgraph", "rag", "openai", "tableau", "azure", "n8n", "zapier", "googlesheets", "docker", "neo4j", "streamlit", "googlecloud"];

export default function ProjectsClient() {
  const router = useRouter();
  const [filt, setFilt] = useState<"all" | Category>("all");
  const [tool, setTool] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 850);
    return () => clearInterval(t);
  }, []);

  const belt = BELT.map((k) => [k, PROJECTS.filter((p) => hasTool(p.tags, k)).length] as const).filter(([, n]) => n > 0);
  const shown = PROJECTS.filter((p) => (filt === "all" || p.c === filt) && (!tool || hasTool(p.tags, tool)));

  return (
    <>
      <div className="belt">
        <span className="belt-h">Most-used tools <small>tap to filter</small></span>
        <div className="belt-r">
          {belt.map(([k, n]) => (
            <button key={k} type="button" className="bt" aria-pressed={tool === k} onClick={() => setTool(tool === k ? null : k)}>
              <Logo k={k} /><span>{TNAME[k]}</span><em>{n}</em>
            </button>
          ))}
          {tool && <button type="button" className="bt clr" onClick={() => setTool(null)}>Clear ✕</button>}
        </div>
      </div>
      <div className="tabs">
        {(["all", "ai", "auto", "analytics"] as const).map((k) => (
          <button key={k} className="tab" type="button" aria-pressed={filt === k} onClick={() => setFilt(k)}>
            {k === "all" ? `All (${PROJECTS.length})` : CATEGORY[k]}
          </button>
        ))}
      </div>
      <div className={"grid" + (filt === "all" && !tool ? " all" : "")}>
        {shown.map((p, i) => (
          <article key={p.slug} className="proj" id={"p-" + p.slug} onClick={(e) => { if (!(e.target as HTMLElement).closest("a")) router.push("/projects/" + p.slug); }}>
            <MiniFlow arch={p.arch} k={tick + PROJECTS.indexOf(p) * 3} />
            <div className="kind">{CATEGORY[p.c]}</div>
            <h3>{p.name}</h3>
            <p>{p.summary}</p>
            <div className="metric">{p.metric}<small>{p.metricLabel}</small></div>
            <div className="tags">{p.tags.map((t) => <ToolChip key={t} t={t} />)}</div>
            <div className="cardact">
              <Link className="cs" href={"/projects/" + p.slug}>Read case study →</Link>
              {p.link && <a className="go" href={p.link.href}>{p.link.label.replace(/^(View |Open (in )?)/, "")} ↗</a>}
            </div>
          </article>
        ))}
        {!shown.length && <p style={{ color: "var(--mute)" }}>No projects match that filter.</p>}
      </div>
      <div className="more">
        <p><b>These are the highlights.</b> There&apos;s more on GitHub: course builds, experiments and work in progress.</p>
        <a href={SITE.github}>GitHub ↗</a>
        <a href={SITE.linkedin}>LinkedIn ↗</a>
        <a href={SITE.tableau}>Tableau Public ↗</a>
      </div>
    </>
  );
}
