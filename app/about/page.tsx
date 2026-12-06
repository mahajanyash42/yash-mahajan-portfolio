import type { Metadata } from "next";
import Link from "next/link";
import { LIFE, SITE, type Life } from "@/data/site";

export const metadata: Metadata = {
  title: "Human in the loop",
  description: "The human behind the agent: Yash Mahajan's model card, training run, and life outside work — football, cricket, keyboard, the gym and the stage.",
};

function PhotoCard({ l, real }: { l: Life; real: boolean }) {
  return (
    <article className="pc" id={real ? "life-" + l.id : undefined} aria-hidden={real ? undefined : true}>
      <div className="ph">
        {l.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={l.photo} alt={real ? l.t : ""} />
        ) : (
          <>
            <svg viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: l.icon }} />
            <span className="soon">Photo coming</span>
          </>
        )}
      </div>
      <h3>{l.t}</h3>
      <p>
        {l.d}
        {l.id === "keys" && <> <a href={SITE.youtube}>Watch ↗</a></>}
      </p>
    </article>
  );
}

export default function AboutPage() {
  return (
    <main>
      <section className="band about pagehead" id="life">
        <div className="wrap">
          <h2>Human in the loop</h2>
          <p className="lead">Every good agent needs one. Here&apos;s the human behind this one.</p>

          <article className="mcard">
            <div className="mc-top"><span className="mono">yashmahajan / human-v2026</span><span className="pill">Available for full-time roles from {SITE.startDate}</span></div>
            <div className="mc-grid">
              <div className="mc-l">
                <h3>Model card</h3>
                <p>A business-first builder. Starts by sitting with the people doing the work, maps the workflow, then ships the AI agent or automation that fixes it, and teaches the team to use it. Comes with unusually high energy.</p>
                <dl className="spec">
                  <dt>Base model</dt><dd>Mumbai. B.E. in Information Technology, Vidyalankar Institute of Technology</dd>
                  <dt>Pre-training</dt><dd>Cloud &amp; DevOps at Jio Platforms: 50+ servers, 99.9% uptime target</dd>
                  <dt>Fine-tuning</dt><dd>M.S. Information Systems &amp; AI, University of Maryland (Dec 2026)</dd>
                  <dt>Capabilities</dt><dd>Stakeholder interviews &amp; workflow mapping · AI agents &amp; RAG · automation (n8n, Zapier) · requirements · SQL &amp; dashboards · team training</dd>
                  <dt>Runs on</dt><dd>Football, cricket, keyboard covers, the gym, and a stage with a mic</dd>
                  <dt>Known bias</dt><dd><b>Real Madrid.</b> Will bring up Cristiano Ronaldo unprompted.</dd>
                  <dt>Intended use</dt><dd>{SITE.roles.join(", ").replace(/, ([^,]*)$/, ", and $1")} roles</dd>
                </dl>
              </div>
              <div className="mc-r">
                <h3>Benchmarks</h3>
                <div className="bench">
                  <div><strong>~23</strong><span>trophies in two years of college</span><em>Athletics</em></div>
                  <div><strong>5×</strong><span>Best Male award</span><em>College</em></div>
                  <div><strong>Mr. VIT</strong><span>Vidyalankar Institute of Technology</span><em>Title</em></div>
                  <div><strong>54</strong><span>students supported as a TA</span><em>Teaching</em></div>
                  <div><strong>19/19</strong><span>routing tests passed by his finance agent</span><em>Evals</em></div>
                  <div><strong>Top 3</strong><span>AGA Datathon 2026</span><em>Competition</em></div>
                </div>
              </div>
            </div>
          </article>

          <div className="run">
            <h3>Training run</h3>
            <p>Loss going down, one epoch at a time.</p>
            <div className="epochs">
              <svg className="loss" viewBox="0 0 1000 110" preserveAspectRatio="none" aria-hidden="true">
                <path className="ax" d="M0 105H1000" />
                <path d="M10 12 C120 20 160 48 200 55 S340 70 400 74 S560 86 600 88 S760 96 800 97 S940 100 990 101" />
                <text x="6" y="10">loss</text>
              </svg>
              <div className="ep"><span className="n">epoch 1</span><h4>Mumbai · VIT</h4><p>B.E. in IT. Athletics Head, Sports Council Advisor, fashion show lead, Mr. VIT.</p></div>
              <div className="ep"><span className="n">epoch 2</span><h4>Jio Platforms</h4><p>Dec 2023 – Aug 2024. Cloud and DevOps across 50+ servers.</p></div>
              <div className="ep"><span className="n">epoch 3</span><h4>University of Maryland</h4><p>M.S. Information Systems &amp; AI. TA from Jan 2026, 54 students.</p></div>
              <div className="ep"><span className="n">epoch 4</span><h4>Summer 2026</h4><p>Wave Automate, Compass Pro Bono, and a Microsoft practicum, all at once.</p></div>
              <div className="ep next"><span className="n">epoch 5</span><h4>Your team?</h4><p>Ready from {SITE.startDate}.</p><Link href="/contact">Start the conversation →</Link></div>
            </div>
          </div>

          <div className="loves"><b>Also runs on</b>{["Real Madrid", "Cristiano Ronaldo", "Team India", "Keyboard covers", "Lifting", "Indian & Pan-Asian food", "Public speaking"].map((x) => <span key={x}>{x}</span>)}</div>
          <div className="strip" aria-label="Photos from outside work">
            <div className="track">
              {LIFE.map((l) => <PhotoCard key={l.id} l={l} real />)}
              {LIFE.map((l) => <PhotoCard key={"dup-" + l.id} l={l} real={false} />)}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
