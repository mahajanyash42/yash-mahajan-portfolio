"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { SITE, PROJECTS } from "@/data/site";
import { route, retrieve, INTRO, PRESETS, type Chunk, type Retriever } from "@/lib/agent";
import kbData from "@/data/kb.json";
import evalData from "@/data/eval.json";
import dynamic from "next/dynamic";
import TalkingAvatar from "@/components/TalkingAvatar";
import type { Avatar3DConfig } from "@/components/Avatar3D";
// three.js only downloads when a 3D avatar is switched on
const Avatar3D = dynamic(() => import("@/components/Avatar3D"), { ssr: false });
import { canRecord, level, record, speak, stopSpeaking, transcribe, unlock, type Recording, type VoiceChunk } from "@/lib/voice-client";

// id → {title, href} for rendering citations from the live agent
const DOC = new Map((kbData as { chunks: { id: string; title: string; href: string }[] }).chunks.map((c) => [c.id, c]));
const EVAL = evalData as { status: string; n?: number; topK?: number; hits?: { hybrid: number; bm25: number; vector: number }; embedModel?: string };
const SAMPLE_JD = `Forward Deployed Engineer, AI (sample posting)
You will embed with customer teams to understand their workflows, then design and ship LLM-powered agents and automations that solve real problems.
Requirements:
- Strong Python and SQL
- Experience building with LLMs: RAG, tool calling, agent frameworks such as LangGraph or LangChain
- Comfortable talking to non-technical stakeholders and translating business needs into technical solutions
- Experience deploying on a cloud platform (Azure, GCP or AWS) and with Docker
- Can run workshops and train users on new tools
- Nice to have: Kubernetes, TypeScript, experience in healthcare or finance`;
type JDRow = { requirement: string; match: string; evidence: string };
type Live = { kind: "text"; text: string; followups: string[]; ok?: boolean; bad: string[]; cites?: number; streaming: boolean }
  | { kind: "jd"; headline: string; rows: JDRow[]; followups: string[]; ok: boolean; bad: string[]; cites: number }
  | { kind: "msg"; text: string };

// [[id]] citations → links, unverified figures underlined
function Rich({ text, bad = [] }: { text: string; bad?: string[] }) {
  const cite = (id: string, key: string) => {
    const d = DOC.get(id.toLowerCase());
    if (!d) return null;
    return /^https?:/.test(d.href)
      ? <a key={key} className="cite" href={d.href} target="_blank" rel="noopener noreferrer">{d.title} ↗</a>
      : <Link key={key} className="cite" href={d.href}>{d.title}</Link>;
  };
  const marks = (t: string, key: string) => {
    if (!bad.length) return [t];
    const re = new RegExp("(" + bad.map((b) => b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "g");
    return t.split(re).map((p, i) => (bad.includes(p) ? <span key={key + i} className="uv" title="Not found in the sources">{p}</span> : p));
  };
  const inline = (line: string, k: string) => line.replace(/\[\[[^\]]*$/, "").split(/(\[\[[a-z]+:[a-z0-9-]+\]\])/i)
    .map((seg, i) => (/^\[\[/.test(seg) ? cite(seg.slice(2, -2), k + "c" + i)
      : <span key={k + "t" + i}>{seg.split(/(\*\*[^*]+\*\*)/).map((p, j) => (/^\*\*[^*]+\*\*$/.test(p) ? <b key={j}>{marks(p.slice(2, -2), k + i + "b" + j)}</b> : <span key={j}>{marks(p.replace(/\*\*/g, ""), k + i + "s" + j)}</span>))}</span>));
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const out: React.ReactNode[] = [];
  let ul: React.ReactNode[] = [];
  const flush = () => { if (ul.length) { out.push(<ul key={"u" + out.length}>{ul}</ul>); ul = []; } };
  lines.forEach((l, i) => {
    if (/^[-•]\s/.test(l)) ul.push(<li key={i}>{inline(l.replace(/^[-•]\s/, ""), "l" + i)}</li>);
    else { flush(); out.push(<p key={i}>{inline(l, "p" + i)}</p>); }
  });
  flush();
  return <>{out}</>;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const BUB0 = "Hey! Ask me anything 👇";
const LINES = [BUB0, "Fun fact: my finance agent passed 19/19 routing tests", "I map the workflow first, then build the AI 🛠️", "Real Madrid till I die ⚽", "Try asking: what does he do for fun?", "Yes, I play keyboard too 🎹"];
const RET: Retriever[] = ["projects", "experience", "skills", "life"];
const DEPLOY = ["AGENTS", "AUTOMATIONS", "DASHBOARDS", "FIXES"];
const NODES = [
  { id: "q", l: "Query", s: "input" }, { id: "router", l: "Router", s: "LLM plans" }, { id: "projects", l: "Projects", s: "hybrid RAG" },
  { id: "experience", l: "Experience", s: "hybrid RAG" }, { id: "skills", l: "Profile", s: "hybrid RAG" }, { id: "life", l: "Life", s: "hybrid RAG" },
  { id: "val", l: "Validator", s: "grounding" }, { id: "ans", l: "Answer", s: "output" },
];
const EDGES: [string, string][] = [["q", "router"], ...RET.map((k) => ["router", k] as [string, string]), ...RET.map((k) => [k, "val"] as [string, string]), ["val", "ans"]];

type Answer = { intent: string; hits: Chunk[] } | { refused: true } | null;

export default function HomeClient() {
  // ---------- hero ----------
  const hiRef = useRef<HTMLDivElement>(null);
  const posesRef = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);
  const [wave, setWave] = useState(false);
  const [ready, setReady] = useState(false);
  const [bubble, setBubble] = useState<{ text: string; thinking?: boolean }>({ text: BUB0 });
  const lineIdx = useRef(0);
  const [word, setWord] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setWord((w) => (w + 1) % DEPLOY.length), 2200);
    return () => clearInterval(t);
  }, []);
  const bubTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const ua = navigator.userAgent;
    // Apple's WebKit (every iPhone browser, in-app views, Mac Safari) can't show the video's see-through background
    const apple = /iP(hone|ad|od)/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) || (/AppleWebKit/.test(ua) && !/Chrome|Chromium|CriOS|Edg|Android|Firefox|FxiOS/.test(ua));
    const v = document.createElement("video");
    if (apple || !v.canPlayType('video/webm; codecs="vp9"')) {
      setStill(true);
      const w = new Image();
      w.onload = () => setWave(true); // animated WebP keeps transparency on Apple devices
      w.src = "/avatar-wave.webp";
    }
    const t = setTimeout(() => setReady(true), 1800);
    // fit the giant headline to the screen width
    const fit = () => {
      const h = document.querySelector<HTMLElement>(".big");
      if (!h) return;
      const r = document.documentElement.style;
      r.removeProperty("--bigfs");
      const fs = parseFloat(getComputedStyle(h).fontSize), w = h.parentElement!.clientWidth;
      // widest line: the whole headline on desktop, or the longest rotating word on its own line on phones
      const sw = Math.max(h.scrollWidth, ...Array.from(h.querySelectorAll<HTMLElement>(":scope>span, .rot>span")).map((e) => e.scrollWidth * (e.closest(".rot") ? 1.05 : 1)));
      if (sw > w) r.setProperty("--bigfs", Math.floor((fs * w) / sw * 0.95) + "px");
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
  const nextLine = () => {
    if (talking) { stopSpeaking(); setTalking(false); say("Okay, I'll stop talking 🤐"); bubTimer.current = setTimeout(() => setBubble({ text: BUB0 }), 3000); return; }
    if (busy.current) return; lineIdx.current = (lineIdx.current + 1) % LINES.length; say(LINES[lineIdx.current]); };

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
  const [live, setLive] = useState<Live | null>(null);
  const [phase, setPhase] = useState("");
  const [mode, setMode] = useState<"ask" | "jd">("ask");
  // ---------- voice ----------
  const [voiceOn, setVoiceOn] = useState(false);   // read answers aloud for typed questions too
  const [micOk, setMicOk] = useState(false);
  const [talking, setTalking] = useState(false);
  const [listening, setListening] = useState<"idle" | "rec" | "stt">("idle");
  const recRef = useRef<Recording | null>(null);
  // full 3D avatar: on when NEXT_PUBLIC_AVATAR_3D_URL is set, or try the stand-in with ?avatar3d=demo
  const [av3d, setAv3d] = useState<Avatar3DConfig | null>(null);
  const [av3dReady, setAv3dReady] = useState(false);
  useEffect(() => {
    const demo = new URLSearchParams(location.search).get("avatar3d");
    const url = process.env.NEXT_PUBLIC_AVATAR_3D_URL;
    if (demo === "off") return;
    if (demo === "demo") setAv3d({ url: "/avatar-3d-demo.glb", body: "F" });
    else if (url) setAv3d({ url, body: process.env.NEXT_PUBLIC_AVATAR_3D_BODY === "F" ? "F" : "M" });
  }, []);
  useEffect(() => {
    setMicOk(canRecord());
    setVoiceOn(localStorage.getItem("voice") === "on");
    return () => { stopSpeaking(); recRef.current?.cancel(); };
  }, []);
  const toggleVoice = () => {
    const v = !voiceOn;
    setVoiceOn(v); localStorage.setItem("voice", v ? "on" : "off");
    if (v) unlock(); else { stopSpeaking(); setTalking(false); }
  };
  const ask = (text: string, jd = false) => { if (voiceOn && !jd) unlock(); run(text, jd, voiceOn && !jd); };
  const [jdText, setJdText] = useState("");
  const history = useRef<{ role: "user" | "assistant"; content: string }[]>([]);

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

  const runLegacy = async (raw: string) => {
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
    setLat(""); setAnswer(null); setLive(null);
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

  // ---------- live agent (OpenAI tool calling + pgvector hybrid search, via /api/agent) ----------
  const run = async (raw: string, jd = false, voice = false) => {
    const query = raw.trim();
    if (!query || busy.current) return;
    if (jd && query.length < 40) return;
    busy.current = true;
    stopSpeaking(); setTalking(false);
    setThinking(true); setPhase("planning"); say("", true);
    document.getElementById("ym")?.classList.add("think");
    // voice mode keeps the avatar on screen so you can watch him answer
    if (!voice) document.getElementById("ask-sec")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    const st = stRef.current;
    st.on.clear(); st.done.clear(); draw();
    const t0 = performance.now(), lines: string[] = [];
    const push = (h: string) => { lines.push(`<span class="t">${((performance.now() - t0) / 1000).toFixed(2)}s</span> ${h}`); setLog([...lines]); };
    const on = (...ids: string[]) => { ids.forEach((i) => st.on.add(i)); draw(); };
    const done = (...ids: string[]) => { ids.forEach((i) => { st.on.delete(i); st.done.add(i); }); draw(); };
    const finish = (msg = "Done! Answer is below ↓") => {
      if (!voice && matchMedia("(max-width:700px)").matches) setTimeout(() => document.querySelector(".card.answer")?.scrollIntoView({ behavior: "smooth", block: "start" }), 350);
      setLat(((performance.now() - t0) / 1000).toFixed(2) + "s");
      document.getElementById("ym")?.classList.remove("think");
      setThinking(false); setPhase("");
      say(msg); bubTimer.current = setTimeout(() => setBubble({ text: BUB0 }), 5000);
      busy.current = false;
    };
    setRunId("run_" + Math.random().toString(36).slice(2, 8));
    setLat(""); setAnswer(null); setLive(null);
    push(jd ? `<span class="k">job post</span> ${esc(query.slice(0, 90))}${query.length > 90 ? "…" : ""} <span class="t">(${query.length} chars)</span>` : `<span class="k">query</span> "${esc(query)}"`);
    done("q"); on("q>router", "router");
    push('<span class="k">router</span> the LLM is planning which tools to call…');
    let res: Response | null = null;
    try {
      res = await fetch("/api/agent", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q: query, jd, voice, history: jd ? [] : history.current }) });
    } catch { res = null; }
    if (!res || res.status === 503 || !res.body) {
      busy.current = false; setThinking(false); setPhase("");
      if (jd) { setLive({ kind: "msg", text: "Job matching needs the live agent, which isn't available right now. Try asking a question instead." }); finish("Try Ask mode!"); return; }
      push('<span class="k">fallback</span> live agent unavailable → using the built-in agent');
      return runLegacy(query);
    }
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      push(`<span class="k">error</span> ${esc(j.message || "request refused")}`);
      setLive({ kind: "msg", text: j.message || "The agent couldn't take that question. Try again in a minute." });
      st.on.clear(); draw(); finish("Give me a sec…"); return;
    }
    const used = new Set<string>();
    let started = false, final: Live | null = null, rawText = "", voiceParts: VoiceChunk[] = [];
    const reader = res.body.getReader(), dec = new TextDecoder();
    let buf = "";
    const handle = (e: Record<string, any>) => {
      if (e.t === "tool") {
        used.add(e.node); done("q>router"); on("router>" + e.node, e.node);
        const r = (e.results || []) as { id: string; why: string }[];
        push(`<span class="k">tool</span> ${esc(e.name)}(<b>"${esc(String(e.query).slice(0, 60))}"</b>) → <span class="t">${esc(e.mode)}</span> · ${r.length ? r.map((x) => `${esc(x.id)}${x.why ? ` <span class="t">(${esc(x.why)})</span>` : ""}`).join(", ") : "no match"}`);
        setTimeout(() => done("router>" + e.node, e.node), 500);
      } else if (e.t === "model") {
        push(`<span class="k">model</span> ${e.calls} tool call${e.calls === 1 ? "" : "s"} done → ${jd ? "matching requirements" : "writing answer"}`);
      } else if (e.t === "text") {
        if (!started) { started = true; done("router"); used.forEach((k) => on(k + ">val")); on("val"); setPhase("writing"); }
        rawText = e.text;
        const [body] = String(e.text).split(/\n?\s*FOLLOW[A-Z]*:?/i);
        setLive({ kind: "text", text: body, followups: [], bad: [], streaming: true });
      } else if (e.t === "validate") {
        if (!started) { started = true; done("router"); used.forEach((k) => on(k + ">val")); on("val"); }
        push(`<span class="k">validator</span> ${e.nums} figure${e.nums === 1 ? "" : "s"} · ${e.cites} citation${e.cites === 1 ? "" : "s"} checked against ${e.docs} retrieved docs${e.after ? " (after repair)" : ""}`);
        if (e.bad?.length) push(`<span class="k">validator</span> <span style="color:#b07a00">⚠ not found in sources: ${e.bad.map(esc).join(", ")}</span>`);
        if (e.badC?.length) push(`<span class="k">validator</span> <span style="color:#b07a00">⚠ cited but never retrieved: ${e.badC.map(esc).join(", ")}</span>`);
        if (e.badT?.length) push(`<span class="k">validator</span> <span style="color:#b07a00">⚠ named but not in sources: ${e.badT.map(esc).join(", ")}</span>`);
        if (!e.bad?.length && !e.badC?.length && !e.badT?.length && e.calls) push('<span class="k">validator</span> <span class="ok">✓ every figure, name and citation is grounded</span>');
      } else if (e.t === "repair") {
        setPhase("self-correcting");
        push(`<span class="k">validator</span> <span style="color:#b07a00">⚠ flagged ${e.flagged.map(esc).join(", ")} → sending back to the model to fix</span>`);
      } else if (e.t === "final") {
        final = e.jd
          ? { kind: "jd", headline: e.jd.headline, rows: e.jd.rows, followups: e.jd.followups || [], ok: e.ok, bad: e.bad || [], cites: e.cites }
          : { kind: "text", text: e.text, followups: e.followups || [], ok: e.ok, bad: e.bad || [], cites: e.cites, streaming: false };
        if (Array.isArray(e.voice)) voiceParts = e.voice;
        setLive(final);
      } else if (e.t === "error") {
        push(`<span class="k">error</span> ${e.code === "busy" ? "the model is busy" : "run failed"}${e.status ? ` · OpenAI ${e.status}` : ""}${e.detail ? ` · ${esc(String(e.detail))}` : ""}`);
        setLive({ kind: "msg", text: e.code === "busy" ? "The AI is busy right now. Try again in a minute." : "Something went wrong on this run. Try again." });
      }
    };
    try {
      for (;;) {
        const { done: end, value } = await reader.read();
        if (end) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf("\n")) >= 0) { const line = buf.slice(0, nl); buf = buf.slice(nl + 1); if (line.trim()) handle(JSON.parse(line)); }
      }
    } catch { push('<span class="k">error</span> connection dropped'); }
    st.on.clear(); used.forEach((k) => st.done.add(k + ">val")); done("val", "val>ans", "ans");
    if (final) {
      push(`<span class="ok">done</span>`);
      if (!jd && (final as Live).kind === "text") history.current = [...history.current, { role: "user" as const, content: query }, { role: "assistant" as const, content: rawText }].slice(-4);
    }
    if (voice && voiceParts.length) { finish("Let me tell you…"); talk(voiceParts); }
    else finish();
  };

  const talk = async (parts: VoiceChunk[]) => {
    const r = await speak(parts, () => {
      setTalking(true); clearTimeout(bubTimer.current);
      say("🔊 Full answer + sources below ↓ (tap me to stop)");
      const av = document.getElementById("av")?.getBoundingClientRect();
      if (av && (av.bottom < 120 || av.top > innerHeight - 120)) document.getElementById("av")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    if (r === "stopped") return;
    setTalking(false);
    say(r === "failed" ? "My voice isn't working right now, but the answer is below ↓" : "Ask me something else? 🎙️");
    bubTimer.current = setTimeout(() => setBubble({ text: BUB0 }), 6000);
  };

  // tap once to talk, tap again to send (stops by itself after 15 s)
  const micStop = useRef<() => void>(() => {});
  const mic = async () => {
    if (listening === "stt") return;
    if (listening === "rec") return micStop.current();
    if (busy.current) return;
    unlock(); stopSpeaking(); setTalking(false); clearTimeout(bubTimer.current);
    try {
      recRef.current = await record(15000, () => micStop.current());
    } catch {
      say("I need your mic to hear you 🎙️ (or just type below)"); return;
    }
    setListening("rec"); say("I'm listening… tap ■ when you're done 🎙️");
    micStop.current = async () => {
      const rec = recRef.current; recRef.current = null;
      if (!rec) return;
      setListening("stt"); say("", true);
      const blob = await rec.stop();
      const res = blob ? await transcribe(blob) : { error: "I didn't hear anything. Try again?" };
      setListening("idle");
      if (!res.text) { say(res.error || "I didn't catch that. Try again?"); return; }
      setMode("ask"); setQ(res.text);
      run(res.text, false, true);
    };
  };

  return (
    <main>
      <header className="hero" id="top">
        <div className="hi" ref={hiRef} onPointerMove={onMove} onPointerLeave={onLeave}>
          <h1 className="big" aria-label={"I deploy " + DEPLOY.map((w) => w.toLowerCase()).join(", ")}>
            <span aria-hidden="true">I DEPLOY </span>
            <span className="rot" aria-hidden="true">
              {DEPLOY.map((w, i) => <span key={w} className={i === word ? "on" : i === (word + DEPLOY.length - 1) % DEPLOY.length ? "off" : ""}>{w}.</span>)}
            </span>
          </h1>
          <p className="side l"><b>I&apos;m Yash Mahajan.</b>{SITE.roles.join(" · ")}</p>
          <p className="side r"><b>M.S. Information Systems &amp; AI</b>University of Maryland, graduating December 2026</p>
          <div className={"av" + (ready ? " ready" : "")} id="av">
            <div className="bubble" id="bub">
              {bubble.thinking ? (<>Thinking <span className="dots"><i /><i /><i /></span></>) : bubble.text}
              {bubble.text === BUB0 && !bubble.thinking && <small style={{ display: "block", fontWeight: 500, color: "var(--mute)", fontSize: 12 }}>(or click me)</small>}
            </div>
            <div className={"poses" + (talking ? " talking" : "") + (av3dReady ? " is3d" : "")} id="poses" ref={posesRef} onClick={nextLine}>
              {av3d && <Avatar3D cfg={av3d} label="3D avatar of Yash" onReady={() => setAv3dReady(true)} onFail={() => { setAv3d(null); setAv3dReady(false); }} />}
              {av3dReady ? null : talking ? (
                <TalkingAvatar level={level} label="3D cartoon avatar of Yash talking" />
              ) : still ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img id="avimg" src={wave ? "/avatar-wave.webp" : "/avatar-still.webp"} width={800} height={480} alt="3D cartoon avatar of Yash waving" decoding="async" />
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
            I sit between the business and the AI. I talk to the people doing the work, map how it really runs, then build the agent or automation that fixes it, and train the team to use it. Below is a real AI agent over my real work. Ask it anything, or paste a job description, and watch it plan, call its tools and fact-check every answer before it reaches you.
          </p>
          <div className="modes" role="tablist" aria-label="Agent mode">
            <button type="button" role="tab" aria-selected={mode === "ask"} onClick={() => setMode("ask")}>Ask a question</button>
            <button type="button" role="tab" aria-selected={mode === "jd"} onClick={() => setMode("jd")}>Match a job</button>
            <button type="button" className="vt" aria-pressed={voiceOn} onClick={toggleVoice} title="Read answers aloud" aria-label={voiceOn ? "Voice replies on" : "Voice replies off"}>{voiceOn ? "🔊" : "🔇"}<span className="vl"> Voice</span> <span className="new">new</span></button>
          </div>
          {mode === "ask" ? (
            <>
              <form className="ask" id="ask" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
                <input id="q" autoComplete="off" maxLength={500} value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. is he a fit for an AI Forward Deployed Engineer role?" aria-label="Ask a question" />
                {micOk && (
                  <button type="button" className={"mic " + listening} onClick={mic} disabled={thinking || listening === "stt"} aria-label={listening === "rec" ? "Stop and send" : "Ask out loud"} title={listening === "rec" ? "Stop and send" : "Ask out loud"}>
                    {listening === "rec" ? <span className="sq" /> : <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>}
                  </button>
                )}
                <button disabled={thinking}>Run</button>
              </form>
              <div className="chips" id="chips">
                {PRESETS.map((p) => <button key={p} className="chip" type="button" onClick={() => { setQ(p); ask(p); }}>{p}</button>)}
              </div>
            </>
          ) : (
            <form className="jdform" onSubmit={(e) => { e.preventDefault(); run(jdText, true); }}>
              <textarea rows={6} maxLength={8000} value={jdText} onChange={(e) => setJdText(e.target.value)} placeholder="Paste a job description here. The agent pulls out the key requirements and matches each one to evidence from Yash's work, gaps included." aria-label="Job description" />
              <div className="jdrow">
                <button type="button" className="chip" onClick={() => setJdText(SAMPLE_JD)}>Try a sample FDE job</button>
                <button className="jdgo" disabled={thinking || jdText.trim().length < 40}>Match me →</button>
              </div>
            </form>
          )}
          <details className="how">
            <summary>How this agent works</summary>
            <ol>
              <li><b>Knowledge base.</b> One master document about Yash, split into {DOC.size} chunks across four areas: projects, experience, profile and life, stored in Postgres with pgvector.</li>
              <li><b>Hybrid retrieval.</b> Each tool scores chunks two ways, BM25 keywords and OpenAI embeddings in pgvector, then fuses the rankings with reciprocal rank fusion.</li>
              <li><b>Agent.</b> An LLM decides which tools to call and with what search, then answers only from what they return, citing each source.</li>
              <li><b>Validator.</b> Code, not the model, checks every figure, named skill or tool, and citation against the retrieved chunks. If something fails, the model gets one chance to fix it, and job-match rows without real evidence are downgraded.</li>
            </ol>
            {EVAL.status === "ok" && EVAL.hits && EVAL.n ? (
              <div className="evalbar" aria-label="Retrieval eval results">
                <span>Retrieval eval · {EVAL.n} recruiter questions · right source in top {EVAL.topK}</span>
                {([["Hybrid", EVAL.hits.hybrid], ["Keywords only", EVAL.hits.bm25], ["Vectors only", EVAL.hits.vector]] as [string, number][]).map(([l, h], i) => (
                  <div className={"er" + (i ? "" : " best")} key={l}><b>{l}</b><i style={{ ["--w" as string]: `${(100 * h) / EVAL.n!}%` }} /><em>{h}/{EVAL.n}</em></div>
                ))}
              </div>
            ) : null}
          </details>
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
              <span>Yash&apos;s agent · {thinking ? <>{phase || "thinking"} <span className="dots"><i /><i /><i /></span></> : answer || live ? "answered" : "ready"}</span>
              {live && live.kind !== "msg" && !thinking && live.ok !== undefined && (live.ok
                ? (live.cites ? <span className="vbadge ok">✓ verified · {live.cites} source{live.cites === 1 ? "" : "s"}</span> : null)
                : <span className="vbadge warn">⚠ check flagged items</span>)}
            </div>
            <div aria-live="polite">
              {!answer && !live && <p style={{ color: "var(--mute)", margin: 0 }}>The answer shows up here, with every claim linked to its source.</p>}
              {live?.kind === "msg" && <p><b>{live.text}</b></p>}
              {live?.kind === "text" && <div className={"atext" + (live.streaming ? " cursor-blink" : "")}><Rich text={live.text} bad={live.bad} /></div>}
              {live?.kind === "jd" && (live.rows.length ? (
                <>
                  <p className="mhead"><Rich text={live.headline} bad={live.bad} /></p>
                  <table className="mtab">
                    <thead><tr><th>Requirement</th><th>Match</th><th>Evidence</th></tr></thead>
                    <tbody>{live.rows.map((r, i) => <tr key={i}><td>{r.requirement}</td><td><span className={"pillm " + r.match}>{r.match}</span></td><td><Rich text={r.evidence} bad={live.bad} /></td></tr>)}</tbody>
                  </table>
                </>
              ) : <p><b>I couldn&apos;t build a match report from that.</b> Try pasting the full job description.</p>)}
              {live && live.kind !== "msg" && !thinking && live.followups.length > 0 && (
                <div className="fus"><small>ask next →</small>{live.followups.map((f) => <button key={f} type="button" className="chip" onClick={() => { setMode("ask"); setQ(f); ask(f); }}>{f}</button>)}</div>
              )}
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
          <p className="note">An LLM answers with tool calling over Yash&apos;s own knowledge base, and code checks every figure and citation before an answer is shown.</p>
        </div>
      </section>
    </main>
  );
}
