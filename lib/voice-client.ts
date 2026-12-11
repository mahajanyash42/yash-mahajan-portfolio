// Browser side of voice mode: records a spoken question, plays the agent's spoken answer through
// Web Audio, and exposes a live loudness level that drives the avatar's mouth.
"use client";

export type VoiceChunk = { t: string; e: number; s: string };
type AS = { type: string };

let ctx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let current: AudioBufferSourceNode | null = null;
let runId = 0;
const buf = new Float32Array(1024);
let smooth = 0, peak = 0.03;

const session = (type: "playback" | "play-and-record") => {
  // Safari 17+: "playback" keeps answers audible when the iPhone's silent switch is on
  const s = (navigator as unknown as { audioSession?: AS }).audioSession;
  if (s) try { s.type = type; } catch { /* older WebKit */ }
};

// An optional 3D avatar can take over playback so it can lip-sync (see Avatar3D)
export type Player = { play: (audio: AudioBuffer, text: string) => Promise<boolean>; stop: () => void };
let player: Player | null = null;
export const setPlayer = (p: Player | null) => { player = p; };
export const hasPlayer = () => !!player;

export function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.connect(ctx.destination);
  }
  return ctx;
}

export const canRecord = () => typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";

// must run inside a tap/click, or iOS keeps audio locked
export function unlock() {
  audioContext();
  session("playback");
  if (ctx!.state !== "running") ctx!.resume().catch(() => {});
  const b = ctx!.createBuffer(1, 1, 22050), s = ctx!.createBufferSource();
  s.buffer = b; s.connect(ctx!.destination); s.start(0);
}

// 0..1 mouth opening, smoothed (fast open, slower close)
export function level() {
  if (!analyser || !current) { smooth *= 0.8; return smooth; }
  analyser.getFloatTimeDomainData(buf);
  let sum = 0;
  for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
  const rms = Math.sqrt(sum / buf.length);
  // auto-gain: compare against the recent loudest level so quiet and loud voices both move the mouth
  peak = Math.max(rms, peak * 0.995, 0.03);
  const target = rms < 0.006 ? 0 : Math.max(0, Math.min(1, (rms / peak - 0.12) * 1.35));
  smooth += (target - smooth) * (target > smooth ? 0.55 : 0.25);
  return smooth;
}

export function stopSpeaking() {
  runId++;
  player?.stop();
  try { current?.stop(); } catch { /* already stopped */ }
  current = null;
}

// fetches every chunk at once, plays them in order; resolves when done or stopped
export async function speak(chunks: VoiceChunk[], onStart?: () => void): Promise<"done" | "stopped" | "failed"> {
  if (!chunks.length) return "done";
  unlock();
  const id = ++runId, c = ctx!;
  const audio = chunks.map((ch) => fetch("/api/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(ch) })
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
    .then((ab) => new Promise<AudioBuffer>((res, rej) => c.decodeAudioData(ab, res, rej))));
  audio.forEach((p) => p.catch(() => {}));
  let started = false;
  for (const [i, p] of audio.entries()) {
    let b: AudioBuffer;
    try { b = await p; } catch { return started ? "done" : "failed"; }
    if (id !== runId) return "stopped";
    if (!started) { started = true; onStart?.(); }
    const ended = player ? await player.play(b, chunks[i].t) : await new Promise<boolean>((res) => {
      const s = c.createBufferSource();
      s.buffer = b; s.connect(analyser!);
      s.onended = () => res(current === s);
      current = s;
      s.start();
    });
    if (!ended || id !== runId) return "stopped";
  }
  current = null;
  return "done";
}

// ---------------- recording ----------------
export type Recording = { stop: () => Promise<Blob | null>; cancel: () => void };
export async function record(maxMs = 15000, onAuto?: () => void): Promise<Recording> {
  session("play-and-record");
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find((t) => MediaRecorder.isTypeSupported?.(t));
  const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  rec.start(250);
  const release = () => { stream.getTracks().forEach((t) => t.stop()); session("playback"); };
  const timer = setTimeout(() => onAuto?.(), maxMs);
  let done: Promise<Blob | null> | null = null;
  return {
    stop: () => (done ||= new Promise((res) => {
      clearTimeout(timer);
      rec.onstop = () => { release(); res(parts.length ? new Blob(parts, { type: rec.mimeType || type || "audio/webm" }) : null); };
      if (rec.state !== "inactive") rec.stop(); else { release(); res(null); }
    })),
    cancel: () => { clearTimeout(timer); rec.onstop = null; if (rec.state !== "inactive") rec.stop(); release(); },
  };
}

export async function transcribe(audio: Blob): Promise<{ text?: string; error?: string }> {
  const fd = new FormData();
  fd.append("audio", audio, "q");
  try {
    const r = await fetch("/api/stt", { method: "POST", body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { error: j.message || (r.status === 503 ? "Voice isn't switched on yet." : "I couldn't catch that. Try again?") };
    return { text: j.text };
  } catch { return { error: "Connection dropped. Try again?" }; }
}
