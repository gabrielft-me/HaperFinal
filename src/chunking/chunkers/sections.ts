/**
 * Handles chunking for structured documents like company snapshots and quotes.
 These documents tend to have clear sections with headings (like "Overview", "Financials", etc.). We respect those natural boundaries by keeping sections together whenever possible, only breaking them up if they're still too large. If the document doesn't have clear sections, we fall back to treating paragraphs as the logical units instead.
 */

import { MemoryEventRow } from "../../types/memory";
import { ChunkPolicy } from "../../config/chunking";
import { TokenCounter } from "../tokenization/tokenizer";
import { splitBySections, splitByParagraphs } from "../tokenization/splitters";
import { packUnitsToChunks, slidingWindowByTokens } from "../tokenization/slidingWindow";
import { normalizeText } from "../../canon/normalize/cleanText";

export function chunkCompanyOrQuote(e: MemoryEventRow, policy: ChunkPolicy, tok: TokenCounter): string[] {
  // Prefer section-based; fallback to paragraph packing.
  const sections = splitBySections(e.text_canonical);
  if (sections.length >= 2) {
    // Pack sections into chunks (each section is a logical unit)
    const units = sections.map(s => `${s.heading}:\n${s.content}`.trim());
    const packed = packUnitsToChunks(units, policy, tok);
    // If still too big (rare), fallback to token sliding window
    return packed.flatMap(ch => (tok.count(ch) > policy.maxTokens ? slidingWindowByTokens(ch, policy, tok, false) : [ch]));
  }

  // fallback: paragraph packing
  const paras = splitByParagraphs(e.text_canonical);
  if (!paras.length) return [normalizeText(e.text_canonical)];
  const packed = packUnitsToChunks(paras, policy, tok);
  return packed;
}
