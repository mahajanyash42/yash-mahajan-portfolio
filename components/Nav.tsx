"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
      </div>
    </nav>
  );
}
