// POST /api/agent — streams the agent run as NDJSON events the home page turns into the live trace.
// Events: tool · model · text · validate · repair · final · error
import { signChunks, speechChunks, voiceEnabled } from "@/lib/voice-server";
import { ASK_PROMPT, JD_PROMPT, TOOLS, chat, configured, parseJD, rateLimit, runTool, splitFollowups, validate, type Msg } from "@/lib/agent-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Body = { q?: unknown; jd?: unknown; history?: unknown; voice?: unknown };

export async function POST(req: Request) {
  if (!configured()) return Response.json({ error: "not_configured" }, { status: 503 });
  let body: Body;
  try { body = await req.json(); } catch { return Response.json({ error: "bad_request" }, { status: 400 }); }
  const jd = body.jd === true;
  const q = typeof body.q === "string" ? body.q.trim() : "";
  if (!q || q.length > (jd ? 8000 : 500) || (jd && q.length < 40)) return Response.json({ error: "bad_request" }, { status: 400 });
  const history: Msg[] = (Array.isArray(body.history) ? body.history : [])
    .filter((m): m is { role: "user" | "assistant"; content: string } => !!m && typeof m === "object" && ["user", "assistant"].includes((m as Msg).role) && typeof (m as Msg).content === "string")
    .slice(-4).map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const limited = await rateLimit(ip);
  if (limited) return Response.json({ error: "rate_limited", message: limited }, { status: 429 });

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(ctl) {
      const send = (e: Record<string, unknown>) => ctl.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      const seen = new Set<string>();
      let calls = 0;
      const messages: Msg[] = [
        { role: "system", content: jd ? JD_PROMPT : ASK_PROMPT },
        ...(jd ? [] : history),
        { role: "user", content: jd ? `JOB DESCRIPTION:\n${q}` : q },
      ];
      // tool-calling loop: the first round must call a tool
      const loop = async (firstChoice: "required" | "auto", repair: boolean) => {
        let text = "";
        for (let round = 0; round < 5; round++) {
          const r = await chat(messages, round === 0 ? firstChoice : "auto", (t) => { if (!jd) send({ t: "text", text: t, repair }); });
          if (!r.calls.length) { text = r.content; messages.push({ role: "assistant", content: text }); break; }
          messages.push({ role: "assistant", content: r.content || null, tool_calls: r.calls });
          const results = await Promise.all(r.calls.map(async (c) => {
            let query = "";
            try { query = String(JSON.parse(c.function.arguments || "{}").query || ""); } catch { /* bad args */ }
            const res = await runTool(c.function.name, query || q.slice(0, 200));
            calls++;
            res.results.forEach((x) => seen.add(x.id));
            send({ t: "tool", name: c.function.name, node: TOOLS[c.function.name]?.node || "", query, mode: res.mode, results: res.results.map(({ id, title, why }) => ({ id, title, why })) });
            return { c, res };
          }));
          for (const { c, res } of results) messages.push({ role: "tool", tool_call_id: c.id, content: JSON.stringify(res.results.map(({ id, title, text }) => ({ id, title, text }))) });
          send({ t: "model", calls });
        }
        return text;
      };
      const check = (text: string) => {
        if (jd) {
          const p = parseJD(text);
          // claims live in strong/partial rows; gap rows may name the missing skill
          const claimed = p.rows.filter((r: { match: string }) => r.match !== "gap").map((r: { evidence: string }) => r.evidence).join(" ");
          const v = validate(p.headline + " " + claimed, seen, q);
          const cites = validate(p.headline + " " + p.rows.map((r: { evidence: string }) => r.evidence).join(" "), seen);
          return { p, v: { ...v, cites: cites.cites, badC: cites.badC } };
        }
        const [answer] = splitFollowups(text);
        return { p: null, v: validate(answer, seen, q) };
      };
      try {
        let text = await loop("required", false);
        let { p, v } = check(text);
        const report = (after?: string) => send({ t: "validate", nums: v.nums.length, cites: v.cites.length, docs: seen.size, bad: v.bad, badC: v.badC, badT: v.badT, calls, after });
        report();
        if (calls && (v.bad.length || v.badC.length || v.badT.length)) {
          send({ t: "repair", flagged: [...v.bad, ...v.badC, ...v.badT] });
          messages.push({ role: "user", content: `Fact check failed. ${v.bad.length ? "These figures are not in your tool results: " + v.bad.join(", ") + ". " : ""}${v.badC.length ? "These citation ids were never returned by a tool: " + v.badC.join(", ") + ". " : ""}${v.badT.length ? "These names are not in any tool result, so they are not supported: " + v.badT.join(", ") + (jd ? ". A requirement whose skill is not named in the tool results is a gap. " : ". ") : ""}Rewrite your answer: remove or correct those items, use only facts and ids from the tool results, and keep the same format${jd ? " (JSON only)" : ", including the FOLLOWUPS line"}.` });
          const fixed = await loop("auto", true);
          if (fixed) { text = fixed; ({ p, v } = check(text)); report("repair"); }
        }
        // hard rules for job matching: a claimed match needs a real citation and no unsupported names
        if (jd && p) {
          p.rows = p.rows.map((r: { requirement: string; match: string; evidence: string }) => {
            if (r.match === "gap") return r;
            const rv = validate(r.evidence, seen, q);
            if (!rv.cites.length || rv.badC.length) return { ...r, match: "gap", evidence: "No evidence found in his sources." };
            if (rv.badT.length) return { ...r, match: "partial" };
            return r;
          });
        }
        const flagged = [...v.bad, ...v.badT];
        const ok = calls > 0 && !v.bad.length && !v.badC.length && !v.badT.length;
        if (jd) send({ t: "final", jd: p, ok, bad: flagged, cites: v.cites.length, calls });
        else {
          const [answer, followups] = splitFollowups(text);
          // voice mode: signed, speakable chunks of the same validated answer
          // an answer with flagged claims is not read aloud; the flags are only visible on screen
          const voice = body.voice === true && voiceEnabled()
            ? signChunks(ok || !calls ? speechChunks(answer) : ["I found an answer, but a couple of details couldn't be fully verified, so I've flagged them on screen below."])
            : undefined;
          send({ t: "final", text: answer, followups, ok, bad: flagged, cites: v.cites.length, calls, voice });
        }
      } catch (e) {
        console.error("agent run failed:", e);
        const err = e as { status?: number; detail?: string; message?: string };
        send({ t: "error", code: err.status === 429 ? "busy" : "failed", status: err.status || 0, detail: err.detail || err.message || "" });
      }
      ctl.close();
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
}
