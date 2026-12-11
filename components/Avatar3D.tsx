"use client";
// Full 3D talking avatar (TalkingHead + three.js). Loads a GLB with ARKit + Oculus viseme blend shapes
// (e.g. an Avaturn T2 avatar made from a selfie), then takes over voice playback so the lips follow each word.
import { useEffect, useRef } from "react";
import { audioContext, setPlayer } from "@/lib/voice-client";

// TTS gives audio without word timings, so spread the words over the clip by length (pauses after punctuation)
function timings(text: string, ms: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const weight = words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 1 + (/[.!?]$/.test(w) ? 4 : /[,;:]$/.test(w) ? 2 : 0));
  const total = weight.reduce((a, b) => a + b, 0) || 1, lead = Math.min(120, ms * 0.04), span = Math.max(0, ms - lead * 2);
  let t = lead;
  const wtimes: number[] = [], wdurations: number[] = [];
  words.forEach((w, i) => {
    const d = (span * weight[i]) / total, pause = /[.!?]$/.test(w) ? 4 : /[,;:]$/.test(w) ? 2 : 0;
    wtimes.push(Math.round(t));
    wdurations.push(Math.round(d * (weight[i] - pause) / weight[i]));
    t += d;
  });
  return { words, wtimes, wdurations };
}

export type Avatar3DConfig = { url: string; body: "M" | "F"; view?: "head" | "upper" };

export default function Avatar3D({ cfg, label, onReady, onFail }: { cfg: Avatar3DConfig; label: string; onReady: () => void; onFail: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef({ onReady, onFail });
  cb.current = { onReady, onFail };
  useEffect(() => {
    const node = ref.current!;
    let dead = false, io: IntersectionObserver | null = null;
    let head: import("@met4citizen/talkinghead").TalkingHead | null = null;
    (async () => {
      try {
        const [{ TalkingHead }, { LipsyncEn }] = await Promise.all([
          import("@met4citizen/talkinghead"),
          import("@met4citizen/talkinghead/modules/lipsync-en.mjs"),
        ]);
        if (dead) return;
        head = new TalkingHead(node, {
          lipsyncModules: [], lipsyncLang: "en", audioCtx: audioContext(),
          cameraView: cfg.view || "upper", cameraRotateEnable: false, cameraPanEnable: false, cameraZoomEnable: false,
          modelPixelRatio: Math.min(window.devicePixelRatio || 1, 2), modelFPS: 30,
          avatarMood: "happy", avatarIdleEyeContact: 0.4, avatarSpeakingEyeContact: 0.8,
          lightAmbientIntensity: 2.4, lightDirectIntensity: 24,
        });
        head.lipsync.en = new LipsyncEn();
        await head.showAvatar({ url: cfg.url, body: cfg.body, avatarMood: "happy", lipsyncLang: "en" });
        if (dead) return;
        const h = head;
        let release: ((v: boolean) => void) | null = null;
        setPlayer({
          play: (audio, text) => new Promise<boolean>((res) => {
            release = res;
            h.speakAudio({ audio, ...timings(text, audio.duration * 1000) }, { lipsyncLang: "en" });
            h.speakMarker(() => { if (release === res) { release = null; res(true); } });
          }),
          stop: () => { h.stopSpeaking(); const r = release; release = null; r?.(false); },
        });
        // save the phone's battery: only animate while the avatar is on screen
        io = new IntersectionObserver(([e]) => (e.isIntersecting ? h.start() : h.stop()));
        io.observe(node);
        cb.current.onReady();
      } catch (e) {
        console.warn("3D avatar unavailable:", (e as Error).message);
        if (!dead) cb.current.onFail();
      }
    })();
    return () => {
      dead = true; io?.disconnect(); setPlayer(null);
      try { head?.stopSpeaking(); head?.stop(); } catch { /* not started */ }
      node.innerHTML = "";
    };
  }, [cfg.url, cfg.body, cfg.view]);
  return <div ref={ref} className="av3d" role="img" aria-label={label} />;
}
