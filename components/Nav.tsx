"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE } from "@/data/site";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
  { href: "/about", label: "Human in the loop" },
  { href: "/contact", label: "Contact" },
];
const NODES: [number, number][] = [[4, 4], [20, 4], [12, 13], [12, 24], [24, 24], [24, 4], [32, 14], [40, 4], [40, 24]];

export function YMLogo({ thinking = false }: { thinking?: boolean }) {
  return (
    <svg className={"ym" + (thinking ? " think" : "")} id="ym" viewBox="0 0 44 28" aria-hidden="true">
      <path className="st" id="ypath" d="M4 4L12 13L12 24" />
      <path className="st" d="M20 4L12 13" />
      <path className="st" id="mpath" d="M24 24L24 4L32 14L40 4L40 24" />
      <g className="nds">{NODES.map(([x, y]) => <circle key={x + "-" + y} className="nd" cx={x} cy={y} r={2.6} />)}</g>
      <circle className="halo" r={4.5}><animateMotion dur="2.6s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear"><mpath href="#mpath" /></animateMotion></circle>
      <circle className="pz" r={2.3}><animateMotion dur="2.6s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear"><mpath href="#mpath" /></animateMotion></circle>
      <circle className="pz" r={2}><animateMotion dur="1.9s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear"><mpath href="#ypath" /></animateMotion></circle>
    </svg>
  );
}

function ModeToggle() {
  const [mode, setMode] = useState<"light" | "dark">("light");
  useEffect(() => {
    setMode(document.documentElement.dataset.mode === "dark" ? "dark" : "light");
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const follow = (e: MediaQueryListEvent) => {
      let saved = null;
      try { saved = localStorage.getItem("ym-mode"); } catch { /* storage blocked */ }
      if (!saved) { const m = e.matches ? "dark" : "light"; document.documentElement.dataset.mode = m; setMode(m); }
    };
    mq.addEventListener("change", follow);
    return () => mq.removeEventListener("change", follow);
  }, []);
  const flip = () => {
    const m = mode === "dark" ? "light" : "dark";
    document.documentElement.dataset.mode = m;
    try { localStorage.setItem("ym-mode", m); } catch { /* storage blocked */ }
    setMode(m);
  };
  return (
    <button type="button" className="mode" onClick={flip} aria-label={mode === "dark" ? "Switch to day mode" : "Switch to night mode"} title={mode === "dark" ? "Day mode" : "Night mode"}>
      <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.3A8.5 8.5 0 0 1 9.7 3.5a8.5 8.5 0 1 0 10.8 10.8z" /></svg>
      <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg>
    </button>
  );
}

export default function Nav() {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <nav>
      <div className="wrap">
        <Link className="brand" href="/" aria-label="Yash Mahajan, home">
          <YMLogo />
          Yash Mahajan
        </Link>
        <div className="links" id="navlinks">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}>{l.label}</Link>
          ))}
          <a className="rbtn" href={SITE.resume}>Resume ↓</a>
        </div>
        <ModeToggle />
      </div>
    </nav>
  );
}
