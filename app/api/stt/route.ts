// POST /api/stt — transcribes a short spoken question (multipart field "audio", max ~3 MB / ~30 s).
import { rateLimit } from "@/lib/agent-server";
import { stt, voiceEnabled } from "@/lib/voice-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(req: Request) {
  if (!voiceEnabled() || !process.env.OPENAI_API_KEY) return Response.json({ error: "not_configured" }, { status: 503 });
  let audio: FormDataEntryValue | null = null;
  try { audio = (await req.formData()).get("audio"); } catch { /* not multipart */ }
  if (!(audio instanceof Blob) || audio.size < 1000 || audio.size > 3_000_000) return Response.json({ error: "bad_request" }, { status: 400 });
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const limited = await rateLimit("stt|" + ip);
  if (limited) return Response.json({ error: "rate_limited", message: limited }, { status: 429 });
  const type = audio.type || "";
  const ext = /mp4|m4a|aac/.test(type) ? "mp4" : /ogg/.test(type) ? "ogg" : /wav/.test(type) ? "wav" : /mpeg|mp3/.test(type) ? "mp3" : "webm";
  try {
    const text = await stt(audio, "question." + ext);
    return Response.json({ text: text.slice(0, 500) });
  } catch (err) {
    return Response.json({ error: "stt_failed", status: (err as { status?: number }).status || 0 }, { status: 502 });
  }
}
