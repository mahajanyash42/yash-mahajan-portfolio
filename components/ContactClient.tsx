"use client";
import { useEffect, useMemo, useState } from "react";
import { SITE } from "@/data/site";

const INT = [["role", "Full-time role"], ["collab", "Project or collab"], ["talk", "Talk or workshop"], ["hi", "Just saying hi"]] as const;
type Intent = (typeof INT)[number][0];

export default function ContactClient() {
  const [intent, setIntent] = useState<Intent>("role");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [msg, setMsg] = useState("");
  const [clock, setClock] = useState("—");
  const [cpe, setCpe] = useState("Copy");
  const [cpm, setCpm] = useState("Copy message");

  useEffect(() => {
    const tick = () => {
      try { setClock(new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit", weekday: "short" }).format(new Date()) + " ET"); } catch {}
    };
    tick();
    const t = setInterval(tick, 20000);
    return () => clearInterval(t);
  }, []);

  const label = INT.find((x) => x[0] === intent)![1];
  const subject = `${label}${name.trim() ? " from " + name.trim() : ""}${company.trim() ? " (" + company.trim() + ")" : ""}`;
  const mailto = useMemo(() => {
    const body = (msg.trim() || "Hi Yash,") + "\n\n— " + name.trim() + (company.trim() ? ", " + company.trim() : "");
    return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [msg, name, company, subject]);
  const payload = JSON.stringify({ to: "yash", intent, from: name.trim() || null, company: company.trim() || null, message: msg.trim() || null }, null, 2);
  const flash = (set: (s: string) => void, orig: string, t: string) => { set(t); setTimeout(() => set(orig), 1600); };

  return (
    <div className="wrap ct">
      <div className="ct-l">
        <h2>Let&apos;s build <i>something.</i></h2>
        <p>Graduating December 2026 and looking for {SITE.roles.join(", ").replace(/, ([^,]*)$/, ", and $1")} roles.</p>
        <div className="status">
          <div><span>Status</span><b className="pill">Open to full-time roles</b></div>
          <div><span>Start date</span><b>{SITE.startDate}</b></div>
          <div><span>Based in</span><b>{SITE.location}</b></div>
          <div><span>Local time</span><b>{clock}</b></div>
        </div>
        <div className="lt">
          <button type="button" className="wide" onClick={async () => { try { await navigator.clipboard.writeText(SITE.email); flash(setCpe, "Copy", "Copied ✓"); } catch { flash(setCpe, "Copy", "Select & copy"); } }}>
            {SITE.email} <span>{cpe}</span>
          </button>
          <a href={SITE.linkedin}>LinkedIn <span>↗</span></a>
          <a href={SITE.github}>GitHub <span>↗</span></a>
          <a href={SITE.resume}>Resume <span>↓</span></a>
          <a href={SITE.youtube}>YouTube <span>↗</span></a>
        </div>
      </div>
      <div className="term">
        <div className="term-top"><i /><i /><i /><span>POST /yash/inbox</span></div>
        <form className="tb" onSubmit={(e) => e.preventDefault()}>
          <label>{"// what's this about?"}</label>
          <div className="intents">
            {INT.map(([k, v]) => <button key={k} type="button" aria-pressed={intent === k} onClick={() => setIntent(k)}>{v}</button>)}
          </div>
          <div className="row2">
            <div><label htmlFor="cn">{"// your name"}</label><input id="cn" autoComplete="name" placeholder="Alex Chen" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div><label htmlFor="cc">{"// company"}</label><input id="cc" autoComplete="organization" placeholder="Acme Analytics" value={company} onChange={(e) => setCompany(e.target.value)} /></div>
          </div>
          <label htmlFor="cm">{"// message"}</label>
          <textarea id="cm" placeholder="Hi Yash, we're hiring a Forward Deployed Engineer and your Compass work caught my eye…" value={msg} onChange={(e) => setMsg(e.target.value)} />
          <pre className="payload" aria-live="polite"><span className="m">POST</span> /yash/inbox{"\n"}{payload}</pre>
          <div className="tact">
            <a href={mailto}>Send request ↗</a>
            <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`To: ${SITE.email}\nSubject: ${subject}\n\n${msg}`); flash(setCpm, "Copy message", "Copied ✓"); } catch { flash(setCpm, "Copy message", "Copy blocked"); } }}>{cpm}</button>
          </div>
          <p className="tnote">Opens your email app with everything filled in. Or write straight to {SITE.email}</p>
        </form>
      </div>
    </div>
  );
}
