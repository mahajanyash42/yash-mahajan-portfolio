// A small, fully grounded "agent": router → retrievers → validator.
// Every answer is built only from the content in data/site.ts, so it cannot make things up.
import { PROJECTS, SPANS, SKILLS, LIFE } from "@/data/site";

export type Retriever = "projects" | "experience" | "skills" | "life";
export type Chunk = { k: Retriever; c?: string; id: string; title: string; say: string; kw: string; href: string; sc?: number };
export type Route = { intent: string; to: Retriever[] };

const stripTags = (s: string) => s.replace(/<[^>]+>/g, "");

export const KB: Chunk[] = [
  ...PROJECTS.map((p) => ({ k: "projects" as const, c: p.c, id: p.slug, title: p.name, say: `${p.name}: ${p.summary}`, kw: `${p.keywords} ${p.tags.join(" ")}`, href: `/projects/${p.slug}` })),
  ...SPANS.map((s) => ({ k: "experience" as const, id: s.id, title: s.org, say: `${s.name} at ${s.org} (${s.when}). ${s.ctx} ${stripTags(s.outs.slice(0, 2).join(". "))}.`, kw: `${s.keywords} ${s.org}`, href: `/experience#${s.id}` })),
  ...SKILLS.map((s) => ({ k: "skills" as const, id: s.id, title: s.t, say: `${s.t}: ${s.d}`, kw: s.keywords, href: "/projects" })),
  ...LIFE.map((l) => ({ k: "life" as const, id: l.id, title: l.t, say: `${l.t}: ${l.d}`, kw: l.keywords, href: `/about#life-${l.id}` })),
];

const STOP = new Set("a an the is are was what who how why does do did he his him yash me about any anything for to of in on and with show tell has have at it this that can be good".split(" "));
const toks = (s: string) => s.toLowerCase().split(/[^a-z0-9.\-/]+/).map((w) => w.replace(/s$/, "")).filter((w) => w && !STOP.has(w));

export function route(q: string): Route {
  const s = q.toLowerCase();
  if (/fun|hobb|outside|free time|life|football|cricket|music|keyboard|piano|gym|workout|youtube|lion|fashion|college|trophy|trophies|award|mr\.? vit|personality/.test(s)) return { intent: "life", to: ["life"] };
  if (/forward|\bfde\b|deployed|adoption|innovation|client|customer|transform|ai-native|lead/.test(s)) return { intent: "fde", to: ["experience", "projects", "skills"] };
  if (/automat|workflow|n8n|zapier|pipeline/.test(s)) return { intent: "auto", to: ["projects", "experience"] };
  if (/analyst|analytics|dashboard|tableau|business|\bbi\b|a\/b|statistic|insight|kpi|requirement|stakeholder/.test(s)) return { intent: "analyst", to: ["projects", "experience", "skills"] };
  if (/hire|why|fit|strong|role|engineer|candidate|best/.test(s)) return { intent: "fit", to: ["projects", "experience", "skills"] };
  if (/stack|skill|tool|know|language|tech/.test(s)) return { intent: "skills", to: ["skills", "projects"] };
  if (/ship|production|deploy|live|real/.test(s)) return { intent: "shipped", to: ["projects", "experience"] };
  if (/work|job|intern|experience|jio|wave|compass|microsoft|teach|\bta\b|company/.test(s)) return { intent: "experience", to: ["experience", "projects"] };
  return { intent: "projects", to: ["projects", "experience", "skills", "life"] };
}

export function retrieve(q: string, r: Route): Chunk[] {
  const qt = toks(q), ql = q.toLowerCase();
  return KB.filter((c) => r.to.includes(c.k))
    .map((c) => {
      const kt = toks(c.kw + " " + c.title), bt = toks(c.say);
      let sc = 0;
      for (const t of qt) sc += kt.includes(t) ? 3 : bt.includes(t) ? 1 : 0;
      if (/ship|production|deploy|live/.test(ql) && /production|deployed|live|shipping/.test(c.kw)) sc += 4;
      if (r.intent === "analyst" && /analyst|requirements|stakeholder|business|kpi/.test(c.kw)) sc += 5;
      if (r.intent === "analyst" && /stakeholder|interviews/.test(c.kw)) sc += 8;
      if (r.intent === "fde" && /forward|stakeholder|workshop|adoption|client|interviews/.test(c.kw)) sc += 6;
      if (r.intent === "auto" && (c.c === "auto" || /automation/.test(c.kw))) sc += 5;
      if (r.intent === "life") sc += 1;
      return { ...c, sc };
    })
    .filter((c) => (c.sc ?? 0) > 0)
    .sort((a, b) => (b.sc ?? 0) - (a.sc ?? 0));
}

export const INTRO: Record<string, string> = {
  fde: "That's his lane: sit with the people, map the workflow, ship the AI, train the team. The evidence:",
  auto: "Plenty. Workflows that run on their own:",
  analyst: "Yes. He starts with the people and the process, then backs it with data and builds the fix:",
  fit: "Short version: he builds AI systems end to end and checks that they actually work. The evidence:",
  skills: "His stack, grounded in what he has actually built with it:",
  shipped: "Yes. Things that run outside a notebook:",
  experience: "Here is what he did there:",
  projects: "Here is the most relevant work:",
  life: "Off the clock, he's just as busy:",
};

export const PRESETS = [
  "Is he a fit for an AI Forward Deployed Engineer role?",
  "Can he do business analysis?",
  "What has he automated?",
  "Has he led AI adoption at a company?",
  "What did he do with Microsoft?",
  "What does he do for fun?",
];
