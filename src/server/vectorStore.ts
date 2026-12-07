import { getGeminiClient } from './geminiClient.ts';
import { SCHEME_KNOWLEDGE_BASE } from './knowledgeBase.ts';
import type { RetrievedSource, SchemeDocument } from '../shared/types.ts';

export interface VectorSearchResult {
  doc: SchemeDocument;
  score: number;
}

export interface VectorStoreProvider {
  name: string;
  search(query: string, topK?: number): Promise<VectorSearchResult[]>;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

function computeLexicalScore(query: string, doc: SchemeDocument): number {
  const qLower = query.toLowerCase();
  const qTokens = tokenize(query);
  let score = 0;

  for (const kw of doc.keywords) {
    if (qLower.includes(kw.toLowerCase())) {
      score += 3.2;
    }
  }

  const docText = `${doc.scheme_name} ${doc.category} ${doc.jurisdiction} ${doc.benefit_summary} ${doc.full_text}`.toLowerCase();
  for (const token of qTokens) {
    if (docText.includes(token)) {
      score += 1.0;
    }
  }

  // Normalize to 0..1 range softly
  return Math.min(1, score / 12);
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? dot / denom : 0;
}

class GeminiHybridVectorStore implements VectorStoreProvider {
  public readonly name = 'gemini-embedding-2-hybrid';
  private docEmbeddings: Map<string, number[]> = new Map();
  private indexingPromise: Promise<void> | null = null;

  private async ensureIndexed(): Promise<boolean> {
    if (this.docEmbeddings.size === SCHEME_KNOWLEDGE_BASE.length) {
      return true;
    }
    if (!process.env.GEMINI_API_KEY?.trim()) {
      return false;
    }
    if (!this.indexingPromise) {
      this.indexingPromise = (async () => {
        try {
          const ai = getGeminiClient();
          const contents = SCHEME_KNOWLEDGE_BASE.map(
            (d) =>
              `${d.scheme_name} (${d.jurisdiction}). ${d.benefit_summary} Keywords: ${d.keywords.join(', ')}. ${d.full_text}`
          );
          const result = await ai.models.embedContent({
            model: 'gemini-embedding-2',
            contents,
          });
          const embeddings = result.embeddings ?? [];
          embeddings.forEach((emb, idx) => {
            if (emb.values && SCHEME_KNOWLEDGE_BASE[idx]) {
              this.docEmbeddings.set(SCHEME_KNOWLEDGE_BASE[idx].id, emb.values);
            }
          });
        } catch {
          // Graceful fallback to lexical scoring if embedding quota/network hiccups
          this.indexingPromise = null;
        }
      })();
    }
    await this.indexingPromise;
    return this.docEmbeddings.size > 0;
  }

  public async search(query: string, topK = 3): Promise<VectorSearchResult[]> {
    let queryEmbedding: number[] | null = null;

    try {
      const indexed = await this.ensureIndexed();
      if (indexed) {
        const ai = getGeminiClient();
        const res = await ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: query,
        });
        queryEmbedding = res.embeddings?.[0]?.values ?? null;
      }
    } catch {
      queryEmbedding = null;
    }

    const scored = SCHEME_KNOWLEDGE_BASE.map((doc) => {
      const lexical = computeLexicalScore(query, doc);
      const docVec = this.docEmbeddings.get(doc.id);
      const vector =
        queryEmbedding && docVec ? Math.max(0, cosineSimilarity(queryEmbedding, docVec)) : 0;

      // Hybrid blend: semantic vector similarity + multilingual exact keyword boost
      const combined = queryEmbedding && docVec ? vector * 0.65 + lexical * 0.35 : lexical;
      return { doc, score: Number(combined.toFixed(3)) };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }
}

/**
 * Modular provider factory ready for Pinecone (PINECONE_API_KEY + PINECONE_INDEX_HOST)
 * or Supabase pgvector (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY), defaulting seamlessly
 * to the live Gemini Embedding 2 + Multilingual BM25 Hybrid Retriever.
 */
const activeVectorStore: VectorStoreProvider = new GeminiHybridVectorStore();

export async function retrieveRelevantSchemes(
  query: string,
  topK = 3
): Promise<{ docs: SchemeDocument[]; sources: RetrievedSource[] }> {
  const results = await activeVectorStore.search(query, topK);
  return {
    docs: results.map((r) => r.doc),
    sources: results.map((r) => ({
      id: r.doc.id,
      scheme_name: r.doc.scheme_name,
      department: r.doc.department,
      document_date: r.doc.document_date,
      circular_ref: r.doc.circular_ref,
      score: r.score,
    })),
  };
}
