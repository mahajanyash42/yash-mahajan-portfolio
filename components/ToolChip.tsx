import ICONS from "@/lib/icons.json";

// Logos: Simple Icons (CC0). Brands not in that set get a letter badge in their colour.
const ICO = ICONS as Record<string, { p: string; h: string }>;
const BADGE: Record<string, [string, string]> = {
  azure: ["Az", "#0078D4"], openai: ["AI", "currentColor"], slack: ["Sl", "#4A154B"], tableau: ["Tb", "#E97627"],
  sqlserver: ["SS", "#CC2927"], chroma: ["Ch", "#FF6446"], sql: ["SQL", "#336791"], rag: ["RAG", "currentColor"],
};
export const TOOL: Record<string, string> = {
  RAG: "rag", "Graph-RAG": "rag", Python: "python", PostgreSQL: "postgresql", SQL: "sql", Tableau: "tableau", LangGraph: "langgraph",
  LangChain: "langchain", ChromaDB: "chroma", "SQL Server": "sqlserver", Neo4j: "neo4j", Vercel: "vercel", "Azure OpenAI": "azure",
  "Azure Speech": "azure", "Azure SQL": "azure", Docker: "docker", Zapier: "zapier", OpenAI: "openai", "GPT-4o-mini": "openai",
  "Google Sheets": "googlesheets", Slack: "slack", "Google ADK": "google", "Gmail API": "gmail", Gmail: "gmail", SQLite: "sqlite",
  Streamlit: "streamlit", n8n: "n8n", GCP: "googlecloud", "Next.js": "nextdotjs", "MongoDB Atlas": "mongodb", R: "r",
};
export const TNAME: Record<string, string> = {
  azure: "Azure", openai: "OpenAI", googlesheets: "Google Sheets", googlecloud: "Google Cloud", nextdotjs: "Next.js", sqlserver: "SQL Server",
  chroma: "ChromaDB", google: "Google ADK", gmail: "Gmail", mongodb: "MongoDB", sql: "SQL", rag: "RAG", langgraph: "LangGraph",
  langchain: "LangChain", postgresql: "PostgreSQL", sqlite: "SQLite", python: "Python", tableau: "Tableau", neo4j: "Neo4j", docker: "Docker",
  zapier: "Zapier", slack: "Slack", streamlit: "Streamlit", n8n: "n8n", vercel: "Vercel", r: "R", render: "Render",
};
const FAM: Record<string, string> = { postgresql: "sql", sqlserver: "sql", sqlite: "sql" };
export const hasTool = (tags: string[], k: string) =>
  tags.some((t) => TOOL[t] === k || FAM[TOOL[t]] === k || (k === "sql" && t === "Azure SQL"));

export function Logo({ k }: { k: string }) {
  const ic = ICO[k];
  if (ic)
    return (
      <i className="lg" style={{ color: ic.h }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ic.p} /></svg>
      </i>
    );
  const b = BADGE[k];
  if (b) return <i className="lg bd" style={{ ["--c" as string]: b[1] }} data-cur={b[1] === "currentColor" ? "1" : undefined}>{b[0]}</i>;
  return null;
}

export function ToolChip({ t }: { t: string }) {
  const k = TOOL[t];
  return (
    <span className={"tchip" + (k ? "" : " plain")}>
      {k && <Logo k={k} />}
      {t}
    </span>
  );
}
