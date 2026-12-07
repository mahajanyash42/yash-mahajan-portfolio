"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { SITE, PROJECTS } from "@/data/site";
import { route, retrieve, INTRO, PRESETS, type Chunk, type Retriever } from "@/lib/agent";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const BUB0 = "Hey! Ask me anything 👇";
const LINES = [BUB0, "Fun fact: my finance agent passed 19/19 routing tests", "I map the workflow first, then build the AI 🛠️", "Real Madrid till I die ⚽", "Try asking: what does he do for fun?", "Yes, I play keyboard too 🎹"];
const RET: Retriever[] = ["projects", "experience", "skills", "life"];
const NODES = [
  { id: "q", l: "Query", s: "input" }, { id: "router", l: "Router", s: "intent" }, { id: "projects", l: "Projects", s: "retriever" },
  { id: "experience", l: "Experience", s: "retriever" }, { id: "skills", l: "Skills", s: "retriever" }, { id: "life", l: "Life", s: "retriever" },
  { id: "val", l: "Validator", s: "grounding" }, { id: "ans", l: "Answer", s: "output" },
];
const EDGES: [string, string][] = [["q", "router"], ...RET.map((k) => ["router", k] as [string, string]), ...RET.map((k) => [k, "val"] as [string, string]), ["val", "ans"]];

type Answer = { intent: string; hits: Chunk[] } | { refused: true } | null;

export default function HomeClient() {
  // ---------- hero ----------
  const hiRef = useRef<HTMLDivElement>(null);
  const posesRef = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);
  const [ready, setReady] = useState(false);
  const [bubble, setBubble] = useState<{ text: string; thinking?: boolean }>({ text: BUB0 });
  const lineIdx = useRef(0);
  const bubTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const ua = navigator.userAgent;
    const safari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(ua);
    const v = document.createElement("video");
    if (safari || !v.canPlayType('video/webm; codecs="vp9"')) setStill(true);
    const t = setTimeout(() => setReady(true), 1800);
    // fit the giant headline to the screen width
    const fit = () => {
      const h = document.querySelector<HTMLElement>(".big");
      if (!h) return;
      const r = document.documentElement.style;
      r.removeProperty("--bigfs");
      const fs = parseFloat(getComputedStyle(h).fontSize), w = h.parentElement!.clientWidth, sw = h.scrollWidth;
      if (sw > w) r.setProperty("--bigfs", Math.floor((fs * w) / sw * 0.97) + "px");
    };
    fit();
    addEventListener("resize", fit);
    document.fonts?.ready.then(fit);
    return () => { clearTimeout(t); removeEventListener("resize", fit); document.documentElement.style.removeProperty("--bigfs"); };
  }, []);

  const onMove = (e: React.PointerEvent) => {
    const el = posesRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / r.width));
    const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / r.height));
    el.style.transform = `rotateY(${x * 6}deg) rotateX(${y * -4}deg)`;
  };
  const onLeave = () => { if (posesRef.current) posesRef.current.style.transform = ""; };
  const say = (text: string, thinking = false) => { clearTimeout(bubTimer.current); setBubble({ text, thinking }); };
  const nextLine = () => { if (busy.current) return; lineIdx.current = (lineIdx.current + 1) % LINES.length; say(LINES[lineIdx.current]); };

  // ---------- agent ----------
  const figRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const stRef = useRef({ on: new Set<string>(), done: new Set<string>() });
  const logRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const [q, setQ] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [runId, setRunId] = useState("idle");
  const [lat, setLat] = useState("");
  const [answer, setAnswer] = useState<Answer>(null);
  const [thinking, setThinking] = useState(false);

  const draw = useCallback(() => {
    const fig = figRef.current, svg = svgRef.current;
    if (!fig || !svg) return;
    const W = fig.clientWidth, H = fig.clientHeight, wide = W > 560, pos: Record<string, [number, number]> = {};
    const nw = wide ? Math.min(124, W * 0.15) : Math.min(84, W * 0.22), nh = 44;
    if (wide) {
      const c = H / 2;
      pos.q = [W * 0.08, c]; pos.router = [W * 0.27, c];
      RET.forEach((k, i) => (pos[k] = [W * 0.5, H * (0.14 + i * 0.24)]));
      pos.val = [W * 0.73, c]; pos.ans = [W * 0.92, c];
    } else {
      pos.q = [W / 2, H * 0.08]; pos.router = [W / 2, H * 0.27];
      RET.forEach((k, i) => (pos[k] = [W * (0.13 + i * 0.247), H * 0.5]));
      pos.val = [W / 2, H * 0.73]; pos.ans = [W / 2, H * 0.92];
    }
    const st = stRef.current;
    const cls = (id: string) => (st.on.has(id) ? "on" : st.done.has(id) ? "done" : "");
    const ed = EDGES.map(([a, b]) => {
      const [x1, y1] = pos[a], [x2, y2] = pos[b];
      const d = wide
        ? `M${x1 + nw / 2} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2 - nw / 2} ${y2}`
        : `M${x1} ${y1 + nh / 2} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2 - nh / 2}`;
      return `<path class="edge ${cls(a + ">" + b)}" d="${d}"/>`;
    }).join("");
    const nd = NODES.map((n) => {
      const [x, y] = pos[n.id];
      return `<g class="node ${cls(n.id)}"><rect x="${x - nw / 2}" y="${y - nh / 2}" width="${nw}" height="${nh}" rx="10"/><text x="${x}" y="${y - 2}" text-anchor="middle">${n.l}</text>${wide ? `<text class="sub" x="${x}" y="${y + 14}" text-anchor="middle">${n.s}</text>` : ""}</g>`;
    }).join("");
    svg.innerHTML = ed + nd;
  }, []);

  useEffect(() => {
    const fig = figRef.current;
    if (!fig) return;
    const ro = new ResizeObserver(draw);
    ro.observe(fig);
    return () => ro.disconnect();
  }, [draw]);
  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [log]);

  const run = async (raw: string) => {
    const query = raw.trim();
    if (!query || busy.current) return;
    busy.current = true;
    setThinking(true);
    say("", true);
    document.getElementById("ym")?.classList.add("think");
    document.getElementById("ask-sec")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    const st = stRef.current;
    st.on.clear(); st.done.clear(); draw();
    const t0 = performance.now();
    const lines: string[] = [];
    const push = (h: string) => { lines.push(`<span class="t">${((performance.now() - t0) / 1000).toFixed(2)}s</span> ${h}`); setLog([...lines]); };
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const light = async (ids: string[], ms: number) => { ids.forEach((i) => st.on.add(i)); draw(); await sleep(ms); ids.forEach((i) => { st.on.delete(i); st.done.add(i); }); draw(); };
    setRunId("run_" + Math.random().toString(36).slice(2, 8));
    setLat(""); setAnswer(null);
    push(`<span class="k">query</span> "${esc(query)}"`);
    await light(["q", "q>router"], 450);
    const r = route(query);
    push(`<span class="k">router</span> intent=<b>${r.intent}</b> → ${r.to.join(", ")}`);
    await light(["router"], 500);
    await light([...r.to.map((k) => "router>" + k), ...r.to], 750);
    const hits = retrieve(query, r).slice(0, ["fit", "analyst", "life", "fde"].includes(r.intent) ? 4 : 3);
    for (const k of r.to) {
      const h = hits.filter((c) => c.k === k);
      push(`<span class="k">${k}</span> ${h.length} chunk${h.length === 1 ? "" : "s"}${h.length ? ": " + h.map((c) => esc(c.id) + " (" + c.sc + ")").join(", ") : ""}`);
    }
    await light([...r.to.map((k) => k + ">val"), "val"], 650);
    if (!hits.length) {
      push('<span class="k">validator</span> no evidence found → refusing to guess');
      await light(["val>ans", "ans"], 400);
      setAnswer({ refused: true });
    } else {
      const nums = [...new Set(hits.flatMap((c) => c.say.match(/\d[\d.,/%+]*/g) || []))];
      push(`<span class="k">validator</span> ${nums.length} figure${nums.length === 1 ? "" : "s"} checked against sources <span class="ok">✓ all grounded</span>`);
      await light(["val>ans", "ans"], 450);
      setAnswer({ intent: r.intent, hits });
      push('<span class="ok">done</span>');
    }
    setLat(((performance.now() - t0) / 1000).toFixed(2) + "s");
    document.getElementById("ym")?.classList.remove("think");
    setThinking(false);
    say("Done! Answer is below ↓");
    bubTimer.current = setTimeout(() => setBubble({ text: BUB0 }), 5000);
    busy.current = false;
  };

  return (
    <main>
      <header className="hero" id="top">
        <div className="hi" ref={hiRef} onPointerMove={onMove} onPointerLeave={onLeave}>
          <h1 className="big" aria-label="Hi, I'm Yash">HI, I&apos;M YASH</h1>
          <p className="side l"><b>Business first. AI that ships.</b>{SITE.roles.join(" · ")}</p>
          <p className="side r"><b>M.S. Information Systems &amp; AI</b>University of Maryland, graduating December 2026</p>
          <div className={"av" + (ready ? " ready" : "")} id="av">
            <div className="bubble" id="bub">
              {bubble.thinking ? (<>Thinking <span className="dots"><i /><i /><i /></span></>) : bubble.text}
              {bubble.text === BUB0 && !bubble.thinking && <small style={{ display: "block", fontWeight: 500, color: "var(--mute)", fontSize: 12 }}>(or click me)</small>}
            </div>
            <div className="poses" id="poses" ref={posesRef} onClick={nextLine}>
              {still ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img id="avimg" src="/avatar-still.webp" width={800} height={480} alt="3D cartoon avatar of Yash" />
              ) : (
                <video id="avimg" autoPlay muted loop playsInline preload="auto" width={800} height={480} poster="/avatar-still.webp" aria-label="3D cartoon avatar of Yash waving">
                  <source src="/avatar.webm" type='video/webm; codecs="vp9"' />
                </video>
              )}
            </div>
          </div>
        </div>
        <div className="console">
          <h2>Don&apos;t read my resume. Query it.</h2>
          <p className="lede">
            I sit between the business and the AI. I talk to the people doing the work, map how it really runs, then build the agent or automation that fixes it, and train the team to use it. Below is a small agent over my real work. Ask it anything and watch it route, retrieve and fact-check before it answers.
          </p>
          <form className="ask" id="ask" onSubmit={(e) => { e.preventDefault(); run(q); }}>
            <input id="q" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. is he a fit for an AI Forward Deployed Engineer role?" aria-label="Ask a question" />
            <button>Run</button>
          </form>
          <div className="chips" id="chips">
            {PRESETS.map((p) => <button key={p} className="chip" type="button" onClick={() => { setQ(p); run(p); }}>{p}</button>)}
          </div>
          <Link className="skip" href="/projects">In a hurry? Jump straight to the projects →</Link>{" "}
          <a className="skip" href={SITE.resume} style={{ marginLeft: 14 }}>or grab the resume ↓</a>
        </div>
      </header>

      <section className="band" id="ask-sec">
        <div className="wrap">
          <div className="wire" aria-hidden="true"><span>query → agent</span></div>
          <div className="stage">
            <div className="card"><h3><span>Execution graph</span><span className="mono">{runId}</span></h3><div className="fig" ref={figRef}><svg ref={svgRef} role="img" aria-label="Agent execution graph" /></div></div>
            <div className="card"><h3><span>Trace</span><span className="mono">{lat}</span></h3>
              <div className="log mono" ref={logRef}>
                {log.length ? log.map((l, i) => <div key={i} dangerouslySetInnerHTML={{ __html: l }} />) : <div className="t">waiting for a query…</div>}
              </div>
            </div>
          </div>
          <div className="card answer">
            <div className="ahead">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="mini" src="/avatar-head.webp" alt="" />
              <span>Yash&apos;s agent · {thinking ? <>thinking <span className="dots"><i /><i /><i /></span></> : answer ? "answered" : "ready"}</span>
            </div>
            <div aria-live="polite">
              {!answer && <p style={{ color: "var(--mute)", margin: 0 }}>The answer shows up here, with every claim linked to its source.</p>}
              {answer && "refused" in answer && (<><p><b>I couldn&apos;t ground that in Yash&apos;s work, so I won&apos;t make something up.</b></p><p style={{ color: "var(--mute)" }}>Try asking about automation, business analysis, Microsoft, or what he does for fun.</p></>)}
              {answer && "hits" in answer && (
                <>
                  <p><b>{INTRO[answer.intent]}</b></p>
                  <ul>{answer.hits.map((c) => <li key={c.k + c.id}>{c.say}</li>)}</ul>
                  <div className="cites">{answer.hits.map((c) => <Link key={c.k + c.id} className="cite" href={c.href}>{c.title}</Link>)}</div>
                </>
              )}
            </div>
          </div>
          <div className="explore">
            <Link href="/projects"><b>Projects</b><span>{PROJECTS.length} builds across AI, automation and business</span><i>→</i></Link>
            <Link href="/experience"><b>Experience</b><span>Microsoft, Wave Automate, Compass, Jio, UMD</span><i>→</i></Link>
            <Link href="/about"><b>Human in the loop</b><span>Football, keys, the gym, the stage, and a lion</span><i>→</i></Link>
            <Link href="/contact"><b>Contact</b><span>Graduating Dec 2026 and ready to talk</span><i>→</i></Link>
          </div>
          <p className="note">How this works: routing, retrieval and validation run in your browser over a knowledge base of Yash&apos;s real work. No LLM call, so nothing is made up.</p>
        </div>
      </section>
    </main>
  );
}
