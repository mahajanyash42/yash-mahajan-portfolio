"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// App-style bottom navigation, shown on phones only (see .tabbar in globals.css)
const TABS = [
  { href: "/", label: "Home", icon: <path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z" /> },
  { href: "/projects", label: "Projects", icon: <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></> },
  { href: "/experience", label: "Career", icon: <><path d="M4 6h9M7 12h11M4 18h7" /><circle cx="16" cy="6" r="1.6" /><circle cx="20" cy="12" r="1.6" /><circle cx="14" cy="18" r="1.6" /></> },
  { href: "/about", label: "Me", icon: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></> },
  { href: "/contact", label: "Contact", icon: <path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" /> },
];

export default function TabBar() {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <div className="tabbar" role="navigation" aria-label="Sections">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} aria-current={active(t.href) ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{t.icon}</svg>
          <span>{t.label}</span>
        </Link>
      ))}
    </div>
  );
}
