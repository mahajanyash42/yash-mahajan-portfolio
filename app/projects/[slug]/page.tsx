import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROJECTS, CATEGORY } from "@/data/site";
import { ToolChip } from "@/components/ToolChip";
import ArchFlow from "@/components/ArchFlow";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) return {};
  const description = `${p.metric} ${p.metricLabel}. ${p.summary}`;
  return { title: p.name, description, openGraph: { title: `${p.name} · Yash Mahajan`, description, type: "article" }, twitter: { card: "summary_large_image", title: p.name, description } };
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = PROJECTS.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = PROJECTS[i];
  const pv = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const nx = PROJECTS[(i + 1) % PROJECTS.length];
  return (
    <main>
      <section className="band case pagehead" id="case">
        <div className="wrap">
          <Link className="back" href="/projects">← All projects</Link>
          <div className="c-head">
            <div>
              <span className="kind">{CATEGORY[p.c]}</span>
              <h1 className="c-title">{p.name}</h1>
              <p className="c-where">{p.where}</p>
            </div>
            <div className="c-metric"><strong>{p.metric}</strong><span>{p.metricLabel}</span></div>
          </div>
          <div className="c-three">
            <div className="c-box"><h3><small>01</small>The goal</h3><p>{p.goal}</p></div>
            <div className="c-box"><h3><small>02</small>What I built</h3><ul>{p.built.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="c-box res"><h3><small>03</small>The result</h3><ul>{p.results.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
          <ArchFlow arch={p.arch} />
          <div className="c-foot">
            <div className="tags">{p.tags.map((t) => <ToolChip key={t} t={t} />)}</div>
            <div className="c-links">
              {p.link && <a className="main" href={p.link.href}>{p.link.label} ↗</a>}
              <Link href="/contact">Ask me about it</Link>
            </div>
          </div>
          <div className="pn">
            <Link href={"/projects/" + pv.slug}><small>← Previous</small><b>{pv.name}</b></Link>
            <Link href={"/projects/" + nx.slug}><small>Next →</small><b>{nx.name}</b></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
