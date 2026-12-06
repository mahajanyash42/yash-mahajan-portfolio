import type { Metadata } from "next";
import ProjectsClient from "@/components/ProjectsClient";

export const metadata: Metadata = {
  title: "Projects",
  description: "AI systems, automation and business analytics projects by Yash Mahajan, each with a full case study and architecture.",
};

export default function ProjectsPage() {
  return (
    <main>
      <section className="band sec pagehead" id="work">
        <div className="wrap">
          <h2>The evidence</h2>
          <p className="sub2">Every project the agent cites lives here. Pick a lane: AI systems, automation, or business &amp; analytics.</p>
          <ProjectsClient />
        </div>
      </section>
    </main>
  );
}
