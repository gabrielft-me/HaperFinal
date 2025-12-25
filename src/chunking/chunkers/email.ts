import { MemoryEventRow } from "../../types/memory";
import { ChunkPolicy } from "../../config/chunking";
import { TokenCounter } from "../tokenization/tokenizer";
import { splitByParagraphs, splitBySentences } from "../tokenization/splitters";
import { packUnitsToChunks, slidingWindowByTokens } from "../tokenization/slidingWindow";
import { normalizeText } from "../../canon/normalize/cleanText";

export function chunkEmail(e: MemoryEventRow, policy: ChunkPolicy, tok: TokenCounter): string[] {
  const t = normalizeText(e.text_canonical);
  if (tok.count(t) <= policy.maxTokens) return [t];

  // paragraph-first
  const paras = splitByParagraphs(t);
  if (paras.length) {
    const packed = packUnitsToChunks(paras, policy, tok);
    // if some chunks are still huge, fallback to sentence split inside them
    const final = packed.flatMap(ch => {
      if (tok.count(ch) <= policy.maxTokens) return [ch];
      if (!policy.sentenceFallback) return slidingWindowByTokens(ch, policy, tok, true);
      const sents = splitBySentences(ch);
      return packUnitsToChunks(sents, policy, tok);
    });

    return final;
  }

  // last fallback: sliding window with overlap
  return slidingWindowByTokens(t, policy, tok, true);
}
