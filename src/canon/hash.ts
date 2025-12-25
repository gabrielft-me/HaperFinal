import { CanonicalEvent } from "../../types/memory";
import { stableStringify } from "./normalize/stableStringify";

async function sha256(message: string) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function generateContentHash(event: CanonicalEvent): Promise<string> {
  const contentToHash = `${event.source_pk}|${event.title}|${event.text_canonical}|${stableStringify(event.metadata)}|${event.source_updated_at?.toISOString()}`;
  return sha256(contentToHash);
}
