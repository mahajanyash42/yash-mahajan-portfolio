// Hybrid retrieval shared by the API route and the build-time ingest/eval script.
// BM25 keyword scoring + vector (cosine) ranking, fused with reciprocal rank fusion (RRF).

const STOP = new Set('a an the and or of to in on for with is are was were be been his he him her she they them it its this that what which who whom how does do did has have had can could would should will about from at by as any some me my i you your we our yash mahajan tell much many there than then into also just very'.split(' '));
const stem = w => w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
const tok = s => String(s).toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9.+#-]+/).map(w => w.replace(/^[.+-]+|[.+-]+$/g, '')).map(stem).filter(w => w && !STOP.has(w));

function buildIndex(chunks) {
  const docs = chunks.map(c => { const t = tok(c.title); return [...t, ...t, ...tok(c.text)]; });
  const N = docs.length, avg = docs.reduce((s, d) => s + d.length, 0) / N, df = new Map();
  docs.forEach(d => new Set(d).forEach(w => df.set(w, (df.get(w) || 0) + 1)));
  const tf = docs.map(d => { const m = new Map(); d.forEach(w => m.set(w, (m.get(w) || 0) + 1)); return m; });
  return { chunks, docs, N, avg, df, tf };
}
function bm25(ix, q, ids) {
  const qt = [...new Set(tok(q))], k1 = 1.2, b = 0.75, out = [];
  ids.forEach(i => {
    let s = 0; const m = ix.tf[i], len = ix.docs[i].length;
    for (const w of qt) { const f = m.get(w); if (!f) continue; const n = ix.df.get(w); const idf = Math.log(1 + (ix.N - n + .5) / (n + .5)); s += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * len / ix.avg)); }
    if (s > 0) out.push([i, s]);
  });
  return out.sort((a, b) => b[1] - a[1]);
}
function vec(ix, qv, ids) {
  if (!qv) return [];
  return ids.map(i => [i, ix.chunks[i].v.reduce((s, x, j) => s + x * qv[j], 0)]).sort((a, b) => b[1] - a[1]);
}
// mode: 'hybrid' | 'bm25' | 'vector'. kind: restrict to one tool's chunks (or null).
function search(ix, q, qv, { kind = null, topK = 4, mode = 'hybrid', K = 60 } = {}) {
  const ids = ix.chunks.map((c, i) => i).filter(i => !kind || ix.chunks[i].k === kind);
  const B = mode === 'vector' ? [] : bm25(ix, q, ids), V = mode === 'bm25' ? [] : vec(ix, qv, ids);
  const f = new Map();
  const put = (list, key) => list.forEach(([i, s], r) => { const e = f.get(i) || { i, rrf: 0 }; e[key] = s; e[key + 'Rank'] = r + 1; e.rrf += 1 / (K + r + 1); f.set(i, e); });
  put(B, 'bm25'); put(V.slice(0, Math.max(topK * 3, 10)), 'cos');
  return [...f.values()].sort((a, b) => b.rrf - a.rrf).slice(0, topK).map(e => ({ ...e, chunk: ix.chunks[e.i] }));
}

// vector hits come precomputed (e.g. from pgvector) as [[chunkIndex, cosine], ...] sorted best first
export function fuse(ix, q, vecHits, { kind = null, topK = 4, K = 60 } = {}) {
  const ids = ix.chunks.map((c, i) => i).filter(i => !kind || ix.chunks[i].k === kind);
  const B = bm25(ix, q, ids), f = new Map();
  const put = (list, key) => list.forEach(([i, s], r) => { const e = f.get(i) || { i, rrf: 0 }; e[key] = s; e[key + 'Rank'] = r + 1; e.rrf += 1 / (K + r + 1); f.set(i, e); });
  put(B, 'bm25'); put((vecHits || []).filter(([i]) => ids.includes(i)).slice(0, Math.max(topK * 3, 10)), 'cos');
  return [...f.values()].sort((a, b) => b.rrf - a.rrf).slice(0, topK).map(e => ({ ...e, chunk: ix.chunks[e.i] }));
}
export { tok, buildIndex, search };
