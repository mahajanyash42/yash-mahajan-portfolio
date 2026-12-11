// POST /api/tts — speaks one signed chunk of an agent answer (signatures come from /api/agent's final event,
// so this can't be used as a free text-to-speech service). Returns audio/mpeg.
import { tts, verify, voiceEnabled } from "@/lib/voice-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(req: Request) {
  if (!voiceEnabled()) return Response.json({ error: "not_configured" }, { status: 503 });
  let b: { t?: unknown; e?: unknown; s?: unknown };
  try { b = await req.json(); } catch { return Response.json({ error: "bad_request" }, { status: 400 }); }
  const t = typeof b.t === "string" ? b.t : "", e = Number(b.e), s = typeof b.s === "string" ? b.s : "";
  if (!verify(t, e, s)) return Response.json({ error: "bad_signature" }, { status: 403 });
  try {
    const r = await tts(t);
    return new Response(r.body, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
  } catch (err) {
    return Response.json({ error: "tts_failed", status: (err as { status?: number }).status || 0 }, { status: 502 });
  }
}
