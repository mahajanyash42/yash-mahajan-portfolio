// Runs before every build (npm "prebuild").
// 1. Embeds the knowledge base (data/kb.json) with OpenAI and upserts it into Postgres + pgvector (only changed chunks).
// 2. Runs the retrieval eval (data/eval-questions.json) with the production embeddings and writes data/eval.json,
//    which the home page shows. Never fails the build: without keys it skips and leaves eval.json as "pending".
import pg from "pg";
import { createHash } from "crypto";
import fs from "fs";
import { buildIndex, search } from "../lib/retrieval.mjs";

const KEY = process.env.OPENAI_API_KEY, DB = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const MODEL = process.env.OPENAI_EMBED_MODEL || "text-embedding-3-small";
const BASE = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
const log = (...a) => console.log("[kb]", ...a);
if (!KEY || !DB) { log("OPENAI_API_KEY or DATABASE_URL not set: skipping embeddings and eval"); process.exit(0); }

const embed = async (input) => {
  const r = await fetch(`${BASE}/embeddings`, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${KEY}` }, body: JSON.stringify({ model: MODEL, input }) });
  if (!r.ok) throw new Error(`embeddings ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return (await r.json()).data.map((d) => d.embedding);
};

try {
  const pool = new pg.Pool({ connectionString: DB, max: 2 });
  const sql = { query: async (t, p) => (await pool.query(t, p)).rows };
  const { chunks } = JSON.parse(fs.readFileSync("data/kb.json", "utf8"));
  await sql.query("create extension if not exists vector");
  await sql.query(`create table if not exists kb_chunks (id text primary key, k text not null, title text not null, href text not null, text text not null, hash text not null, embedding vector, updated_at timestamptz not null default now())`);
  await sql.query(`create table if not exists agent_requests (id bigserial primary key, ip_hash text not null, at timestamptz not null default now())`);
  await sql.query("create index if not exists agent_requests_at on agent_requests (at)");
  await sql.query("delete from agent_requests where at < now() - interval '7 days'");

  const hash = (c) => createHash("sha256").update(MODEL + "\n" + c.title + "\n" + c.text).digest("hex");
  const have = new Map((await sql.query("select id, hash from kb_chunks")).map((r) => [r.id, r.hash]));
  const todo = chunks.filter((c) => have.get(c.id) !== hash(c));
  for (let i = 0; i < todo.length; i += 64) {
    const part = todo.slice(i, i + 64), vecs = await embed(part.map((c) => c.title + ". " + c.text));
    for (let j = 0; j < part.length; j++) {
      const c = part[j];
      await sql.query(
        `insert into kb_chunks (id, k, title, href, text, hash, embedding) values ($1,$2,$3,$4,$5,$6,$7::vector)
         on conflict (id) do update set k=excluded.k, title=excluded.title, href=excluded.href, text=excluded.text, hash=excluded.hash, embedding=excluded.embedding, updated_at=now()`,
        [c.id, c.k, c.title, c.href, c.text, hash(c), JSON.stringify(vecs[j])]);
    }
  }
  const ids = chunks.map((c) => c.id);
  await sql.query("delete from kb_chunks where not (id = any($1))", [ids]);
  log(`${chunks.length} chunks in pgvector (${todo.length} embedded this build, model ${MODEL})`);

  // ---- retrieval eval with the production embeddings ----
  const rows = await sql.query("select id, embedding::text as v from kb_chunks");
  const V = new Map(rows.map((r) => [r.id, JSON.parse(r.v)]));
  const withV = chunks.map((c) => ({ ...c, v: V.get(c.id) }));
  const ix = buildIndex(withV);
  const qs = JSON.parse(fs.readFileSync("data/eval-questions.json", "utf8"));
  const qv = await embed(qs.map((x) => x.q));
  const hits = { hybrid: 0, bm25: 0, vector: 0 };
  qs.forEach((x, i) => {
    for (const mode of Object.keys(hits)) {
      const got = search(ix, x.q, qv[i], { mode, topK: 4 }).map((h) => h.chunk.id);
      if (got.some((g) => x.expect.includes(g))) hits[mode]++;
    }
  });
  fs.writeFileSync("data/eval.json", JSON.stringify({ status: "ok", n: qs.length, topK: 4, hits, embedModel: MODEL, date: new Date().toISOString().slice(0, 10) }, null, 1));
  log(`eval: hybrid ${hits.hybrid}/${qs.length} · keyword ${hits.bm25} · vector ${hits.vector}`);
  await pool.end();
} catch (e) {
  console.warn("[kb] ingest/eval failed, keeping previous vectors:", e.message);
}
