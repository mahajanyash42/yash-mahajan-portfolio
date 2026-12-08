import { ImageResponse } from "next/og";
import { ogFonts } from "@/lib/ogFonts";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Yash Mahajan — AI Forward Deployed Engineer & Business Analyst";

// The preview card shown when yashmahajan.com is shared on LinkedIn, X or iMessage.
export default async function OG() {
  const avatar = await readFile(join(process.cwd(), "public/og-avatar.png"));
  const src = `data:image/png;base64,${avatar.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffffff", backgroundImage: "linear-gradient(#eef0f3 1px, transparent 1px), linear-gradient(90deg, #eef0f3 1px, transparent 1px)", backgroundSize: "32px 32px", padding: 60, fontFamily: "Instrument Sans", position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 700 }}>
          <div style={{ fontSize: 26, color: "#ff4a1c", fontFamily: "JetBrains Mono" }}>yashmahajan.com</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 84, fontWeight: 800, fontFamily: "Fraunces", color: "#0f1115", lineHeight: 0.95, display: "flex" }}>I DEPLOY&nbsp;<span style={{ color: "#ff4a1c" }}>AGENTS.</span></div>
            <div style={{ fontSize: 34, color: "#0f1115", marginTop: 22 }}>I&apos;m Yash Mahajan. Business first, AI that ships.</div>
            <div style={{ fontSize: 26, color: "#5b6270", marginTop: 12 }}>AI Forward Deployed Engineer · Business Analyst · AI Innovation &amp; Automation</div>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#ffffff", background: "#0f1115", borderRadius: 14, padding: "12px 20px", alignSelf: "flex-start" }}>Don&apos;t read my resume. Query it.</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" style={{ position: "absolute", right: 30, bottom: 0, height: 560 }} />
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
