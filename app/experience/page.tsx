import type { Metadata } from "next";
import ExperienceClient from "@/components/ExperienceClient";

export const metadata: Metadata = {
  title: "Experience",
  description: "Yash Mahajan's experience as a trace: UMD × Microsoft practicum, Wave Automate, Compass Pro Bono, UMD Teaching Assistant and Jio Platforms.",
};

export default function ExperiencePage() {
  return (
    <main>
      <section className="band sec pagehead xp" id="roles">
        <div className="wrap">
          <h2>Experience, as a <code>trace</code></h2>
          <p className="sub2">Every role is a span. Click one to inspect what went in and what shipped.</p>
          <div className="xstats">
            <div className="hot"><b>4</b><span>roles running in parallel, Summer 2026</span></div>
            <div><b>54</b><span>students trained as a TA</span></div>
            <div><b>50+</b><span>servers run at Jio Platforms</span></div>
            <div><b>1</b><span>prototype presented at Microsoft</span></div>
          </div>
          <ExperienceClient />
          <div className="pre">
            <code>{"// before the trace"}</code>
            <b>B.E. Information Technology · Vidyalankar Institute of Technology, Mumbai</b>
            <span>Athletics Head · Sports Council Advisor · fashion show lead · Mr. VIT</span>
          </div>
        </div>
      </section>
    </main>
  );
}
