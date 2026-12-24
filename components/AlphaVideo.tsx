"use client";
import { useEffect, useRef, useState } from "react";

// Plays a "stacked alpha" MP4 (colour on the top half, alpha mask on the bottom half) through WebGL,
// so Apple devices get a smooth, hardware-decoded, see-through video instead of a heavy animated WebP.
const VS = "attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";
const FS = "precision mediump float;uniform sampler2D t;varying vec2 u;void main(){vec3 c=texture2D(t,vec2(u.x,u.y*.5)).rgb;float al=texture2D(t,vec2(u.x,u.y*.5+.5)).r;gl_FragColor=vec4(c*al,al);}";

type Props = { src: string; poster: string; width: number; height: number; label: string; onFail: () => void };

export default function AlphaVideo({ src, poster, width, height, label, onFail }: Props) {
  const cv = useRef<HTMLCanvasElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const c = cv.current, v = vid.current;
    if (!c || !v) return;
    const gl = c.getContext("webgl", { premultipliedAlpha: true, alpha: true });
    if (!gl) { onFail(); return; }
    const sh = (type: number, s: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { onFail(); return; }
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.clearColor(0, 0, 0, 0);

    let alive = true, raf = 0, first = true;
    const paint = () => {
      if (v.readyState < 2) return;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (first) { first = false; setDrawn(true); }
    };
    const hasRVFC = "requestVideoFrameCallback" in v;
    const loop = () => {
      if (!alive) return;
      paint();
      if (hasRVFC) v.requestVideoFrameCallback(loop); else raf = requestAnimationFrame(loop);
    };
    loop();
    v.addEventListener("loadeddata", paint);
    const err = () => onFail();
    v.addEventListener("error", err);
    v.play().catch(() => { /* autoplay blocked (e.g. Low Power Mode): the still poster stays */ });
    return () => { alive = false; cancelAnimationFrame(raf); v.removeEventListener("loadeddata", paint); v.removeEventListener("error", err); };
  }, [onFail]);

  return (
    <div className="alpha" role="img" aria-label={label}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} width={width} height={height} alt="" style={{ opacity: drawn ? 0 : 1 }} />
      <canvas id="avimg" ref={cv} width={width} height={height} />
      <video ref={vid} src={src} muted loop playsInline autoPlay preload="auto" aria-hidden="true" />
    </div>
  );
}
