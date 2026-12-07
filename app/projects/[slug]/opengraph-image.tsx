import { ImageResponse } from "next/og";
import { ogFonts } from "@/lib/ogFonts";
import { PROJECTS, CATEGORY } from "@/data/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Project case study by Yash Mahajan";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

// The preview card LinkedIn, X and Google show when a case study link is shared.
export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug) ?? PROJECTS[0];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffffff", padding: 64, fontFamily: "Instrument Sans", backgroundImage: "linear-gradient(#eef0f3 1px, transparent 1px), linear-gradient(90deg, #eef0f3 1px, transparent 1px)", backgroundSize: "32px 32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 26, color: "#5b6270", fontFamily: "JetBrains Mono" }}>{`${CATEGORY[p.c]} · case study`}</div>
          <div style={{ fontSize: 26, color: "#ff4a1c", fontFamily: "JetBrains Mono" }}>yashmahajan.com</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, fontWeight: 800, fontFamily: "Fraunces", color: "#ff4a1c", lineHeight: 1 }}>{p.metric}</div>
          <div style={{ fontSize: 30, color: "#5b6270", marginTop: 8 }}>{p.metricLabel}</div>
          <div style={{ fontSize: 68, fontWeight: 800, fontFamily: "Fraunces", color: "#0f1115", marginTop: 28, lineHeight: 1.05 }}>{p.name}</div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#0f1115", borderTop: "3px solid #0f1115", paddingTop: 20 }}>Yash Mahajan · Business first. AI that ships.</div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
