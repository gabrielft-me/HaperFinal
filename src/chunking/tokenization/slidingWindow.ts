import { TokenCounter } from "./tokenizer";
import { ChunkPolicy } from "../../config/chunking";

export function slidingWindowByTokens(
  text: string,
  policy: ChunkPolicy,
  tok: TokenCounter,
  forceOverlap = true
): string[] {
  const tokens = tok.split(text);
  const size = Math.min(policy.maxTokens, Math.max(policy.minTokens, policy.targetTokens));

  const overlap = forceOverlap ? Math.floor(size * policy.overlapRatio) : 0;
  const stride = Math.max(1, size - overlap);

  const chunks: string[] = [];
  for (let start = 0; start < tokens.length; start += stride) {
    const slice = tokens.slice(start, start + size);
    if (!slice.length) break;
    const chunk = tok.join(slice).trim();
    if (chunk) chunks.push(chunk);
    if (start + size >= tokens.length) break;
  }
  return chunks;
}

export function packUnitsToChunks(
  units: string[],
  policy: ChunkPolicy,
  tok: TokenCounter
): string[] {
  // Packs units (paragraphs or sentences) into chunks within maxTokens.
  const chunks: string[] = [];
  let acc: string[] = [];
  let accCount = 0;

  const flush = () => {
    if (!acc.length) return;
    chunks.push(acc.join("\n\n").trim());
    acc = [];
    accCount = 0;
  };

  for (const u of units) {
    const uCount = tok.count(u);

    // if a single unit is too large, hard-split using sliding window on tokens
    if (uCount > policy.maxTokens) {
      flush();
      const windowChunks = slidingWindowByTokens(u, policy, tok, /*forceOverlap=*/false);
      chunks.push(...windowChunks);
      continue;
    }

    if (accCount + uCount <= policy.maxTokens) {
      acc.push(u);
      accCount += uCount;
    } else {
      flush();
      acc.push(u);
      accCount = uCount;
    }
  }

  flush();

  // Merge tiny tail chunks if needed
  if (chunks.length >= 2) {
    const lastIdx = chunks.length - 1;
    const lastCount = tok.count(chunks[lastIdx]);
    if (lastCount < policy.minTokens) {
      const merged = `${chunks[lastIdx - 1]}\n\n${chunks[lastIdx]}`.trim();
      if (tok.count(merged) <= policy.maxTokens) {
        chunks.splice(lastIdx - 1, 2, merged);
      }
    }
  }

  return chunks;
}
