/**
Phone calls often have a summary section and a full transcript. We try to keep the summary as its own chunk (since it's usually concise and valuable), then break the transcript into overlapping windows to preserve context across conversation turns. If the content is small enough, we return it as-is.
 */

import { MemoryEventRow } from "../../types/memory";
import { ChunkPolicy } from "../../config/chunking";
import { TokenCounter } from "../tokenization/tokenizer";
import { splitBySections } from "../tokenization/splitters";
import { slidingWindowByTokens } from "../tokenization/slidingWindow";
import { normalizeText } from "../../canon/normalize/cleanText";

export function chunkPhoneCall(e: MemoryEventRow, policy: ChunkPolicy, tok: TokenCounter): string[] {
  const t = normalizeText(e.text_canonical);
  if (!t) return [];

  // Try to separate summary vs transcript if your canonical has headings.
  const sections = splitBySections(t);

  const summarySec = sections.find(s => /summary/i.test(s.heading));
  const transcriptSec = sections.find(s => /transcript/i.test(s.heading));

  const chunks: string[] = [];

  // Chunk 0: summary (always if available)
  if (summarySec) {
    const summaryText = `${summarySec.heading}:\n${summarySec.content}`.trim();
    chunks.push(summaryText);
  }

  const transcriptText = transcriptSec
    ? `${transcriptSec.heading}:\n${transcriptSec.content}`.trim()
    : t;

  // Transcript: sliding window with overlap (sequential content)
  if (tok.count(transcriptText) <= policy.maxTokens) {
    // If we already added summary, avoid duplicating full text by only adding transcript part
    if (!summarySec || transcriptSec) chunks.push(transcriptText);
  } else {
    const win = slidingWindowByTokens(transcriptText, policy, tok, true);
    chunks.push(...win);
  }

  return chunks;
}
