import { MemoryEventRow, MemoryChunkDraft } from "../types/memory";
import { CHUNK_POLICIES, DEFAULT_POLICY, ChunkPolicy } from "../config/chunking";
import { HeuristicTokenCounter } from "./tokenization/tokenizer";
import { buildChunkPrefix, withPrefix, makePineconeId } from "./format/prefix";
import { normalizeText } from "../canon/normalize/cleanText";
import { chunkCompanyOrQuote } from "./chunkers/sections";
import { chunkEmail } from "./chunkers/email";
import { chunkPhoneCall } from "./chunkers/phoneCall";

// Helper simples de hash para chunks (usando Web Crypto API)
async function sha256Hex(s: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(s);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export type ChunkingOptions = {
  policy?: Partial<Record<string, Partial<ChunkPolicy>>>;
};

export async function chunkEvent(e: MemoryEventRow, opts: ChunkingOptions = {}): Promise<MemoryChunkDraft[]> {
  const tok = new HeuristicTokenCounter();

  const basePolicy = CHUNK_POLICIES[e.event_type] || DEFAULT_POLICY;
  const override = opts.policy?.[e.event_type] ?? {};
  const policy: ChunkPolicy = { ...basePolicy, ...override };

  const prefix = buildChunkPrefix(e);

  let bodies: string[] = [];
  
  // Roteamento por tipo de evento
  if (e.event_type === 'company_snapshot' || e.event_type === 'quote' || e.event_type.includes('update')) {
    bodies = chunkCompanyOrQuote(e, policy, tok);
  } else if (e.event_type === 'email' || e.event_type === 'email_log') {
    bodies = chunkEmail(e, policy, tok);
  } else if (e.event_type === 'phone_call' || e.event_type === 'phone_call_events') {
    bodies = chunkPhoneCall(e, policy, tok);
  } else {
    // Default fallback
    bodies = [normalizeText(e.text_canonical)];
  }

  // Ensure min 1 chunk
  if (!bodies.length) bodies = [normalizeText(e.text_canonical)];

  // Attach prefix, hash, pinecone_id
  // Como sha256 é async, usamos Promise.all
  const drafts = await Promise.all(bodies.map(async (body, i) => {
    const chunkText = withPrefix(prefix, body);
    const chunkHash = await sha256Hex(chunkText);
    
    return {
      event_id: e.id,
      chunk_index: i,
      chunk_text: chunkText,
      chunk_hash: chunkHash,
      pinecone_id: makePineconeId(e, i, chunkHash),
    };
  }));

  return drafts;
}