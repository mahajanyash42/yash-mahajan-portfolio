// Server side of voice mode: turns an agent answer into speakable chunks, signs them so /api/tts only
// speaks real agent answers, and talks to the speech providers.
// Text to speech: ElevenLabs when ELEVENLABS_API_KEY is set, otherwise OpenAI (uses the existing OPENAI_API_KEY).
// Speech to text: OpenAI transcription.
import { createHash, createHmac, timingSafeEqual } from "crypto";

const OPENAI_KEY = process.env.OPENAI_API_KEY || "";
const OPENAI_API = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
const XI_KEY = process.env.ELEVENLABS_API_KEY || "";
// "Will": a young, friendly American default voice. Set ELEVENLABS_VOICE_ID to use a cloned voice instead.
const XI_VOICE = process.env.ELEVENLABS_VOICE_ID || "bIHbv24MWmeRgasZH58o";
const XI_MODEL = process.env.ELEVENLABS_MODEL || "eleven_flash_v2_5";
const OA_TTS_MODEL = process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts";
const OA_TTS_VOICE = process.env.OPENAI_TTS_VOICE || "cedar";
const STT_MODEL = process.env.OPENAI_STT_MODEL || "gpt-4o-mini-transcribe";

export const voiceEnabled = () => process.env.VOICE_MODE !== "off" && Boolean(OPENAI_KEY || XI_KEY);
export const voiceProvider = () => (XI_KEY ? "elevenlabs" : "openai");

// ---------------- speakable text ----------------
// strips citations and markdown, keeps it short enough to listen to, and splits it so the first
// sentence can start playing while the rest is still being generated
export function speechChunks(answer: string, max = 900): string[] {
  const lines = answer.replace(/\[\[[^\]]*\]\]/g, "").replace(/\*\*/g, "").split("\n").map((l) => l.trim()).filter(Boolean)
    .map((l) => l.replace(/^[-•]\s*/, "")).map((l) => (/[.!?:]$/.test(l) ? l : l + "."));
  const text = lines.join(" ").replace(/\s+([.,!?;:])/g, "$1").replace(/\s{2,}/g, " ").trim();
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g)?.map((s) => s.trim()) || (text ? [text] : []);
  const out: string[] = [];
  let used = 0, cur = "";
  for (const s of sentences) {
    if (used + s.length > max) break;
    used += s.length + 1;
    // first chunk = first sentence (fast start); later chunks ~350 chars
    if (!out.length && !cur) { out.push(s); continue; }
    if (cur && cur.length + s.length > 350) { out.push(cur); cur = ""; }
    cur = cur ? cur + " " + s : s;
  }
  if (cur) out.push(cur);
  return out;
}

// ---------------- signing ----------------
const SECRET = process.env.VOICE_SECRET || createHash("sha256").update("voice|" + OPENAI_KEY + XI_KEY).digest("hex");
const mac = (t: string, e: number) => createHmac("sha256", SECRET).update(e + "|" + t).digest("hex");
export function signChunks(chunks: string[]) {
  const e = Date.now() + 15 * 60_000;
  return chunks.map((t) => ({ t, e, s: mac(t, e) }));
}
export function verify(t: string, e: number, s: string) {
  if (!t || t.length > 1000 || !Number.isFinite(e) || e < Date.now() || typeof s !== "string" || s.length !== 64) return false;
  return timingSafeEqual(Buffer.from(mac(t, e), "hex"), Buffer.from(s, "hex"));
}

// ---------------- text to speech ----------------
export async function tts(text: string): Promise<Response> {
  if (XI_KEY) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(XI_VOICE)}/stream?output_format=mp3_44100_64`, {
      method: "POST",
      headers: { "content-type": "application/json", "xi-api-key": XI_KEY, accept: "audio/mpeg" },
      body: JSON.stringify({ text, model_id: XI_MODEL, voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.2, use_speaker_boost: true } }),
    });
    if (r.ok && r.body) return r;
    console.error("elevenlabs tts failed", r.status, (await r.text().catch(() => "")).slice(0, 200));
    if (!OPENAI_KEY) throw Object.assign(new Error("tts failed"), { status: r.status });
  }
  const r = await fetch(`${OPENAI_API}/audio/speech`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${OPENAI_KEY}` },
    body: JSON.stringify({
      model: OA_TTS_MODEL, voice: OA_TTS_VOICE, input: text, response_format: "mp3",
      instructions: "Friendly, upbeat young man talking to a recruiter at a conference. Natural, conversational pace, warm and confident.",
    }),
  });
  if (!r.ok || !r.body) {
    console.error("openai tts failed", r.status, (await r.text().catch(() => "")).slice(0, 200));
    throw Object.assign(new Error("tts failed"), { status: r.status });
  }
  return r;
}

// ---------------- speech to text ----------------
const HINT = "A recruiter asking about Yash Mahajan: his projects, experience at Microsoft, Wave Automate, Compass, Jio and UMD, skills like Python, SQL, Azure, Power BI, AI agents, RAG, automation, and Forward Deployed Engineer or Business Analyst roles.";
export async function stt(audio: Blob, filename: string): Promise<string> {
  const fd = new FormData();
  fd.append("file", audio, filename);
  fd.append("model", STT_MODEL);
  fd.append("language", "en");
  fd.append("prompt", HINT);
  const r = await fetch(`${OPENAI_API}/audio/transcriptions`, { method: "POST", headers: { authorization: `Bearer ${OPENAI_KEY}` }, body: fd });
  if (!r.ok) {
    console.error("openai stt failed", r.status, (await r.text().catch(() => "")).slice(0, 200));
    throw Object.assign(new Error("stt failed"), { status: r.status });
  }
  const j = await r.json();
  return String(j.text || "").trim();
}
