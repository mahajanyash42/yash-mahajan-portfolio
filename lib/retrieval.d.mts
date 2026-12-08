export type KBChunk = { id: string; k: string; title: string; href: string; text: string; v?: number[] };
export type Index = { chunks: KBChunk[] };
export type Hit = { i: number; rrf: number; bm25?: number; bm25Rank?: number; cos?: number; cosRank?: number; chunk: KBChunk };
export function tok(s: string): string[];
export function buildIndex(chunks: KBChunk[]): Index;
export function search(ix: Index, q: string, qv: number[] | null, opts?: { kind?: string | null; topK?: number; mode?: "hybrid" | "bm25" | "vector"; K?: number }): Hit[];
export function fuse(ix: Index, q: string, vecHits: [number, number][], opts?: { kind?: string | null; topK?: number; K?: number }): Hit[];
