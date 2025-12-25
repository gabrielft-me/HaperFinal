import { normalizeText } from "../../canon/normalize/cleanText";

export function splitByParagraphs(text: string): string[] {
  const t = normalizeText(text);
  if (!t) return [];
  return t.split(/\n\s*\n/g).map(p => p.trim()).filter(Boolean);
}

export function splitBySentences(text: string): string[] {
  // Simple sentence splitter (good enough for fallback)
  const t = normalizeText(text);
  if (!t) return [];
  const parts = t
    .split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú0-9])/g)
    .map(s => s.trim())
    .filter(Boolean);
  return parts.length ? parts : [t];
}

export function splitBySections(text: string): { heading: string; content: string }[] {
  const t = normalizeText(text);
  if (!t) return [];

  const lines = t.split("\n");
  const sections: { heading: string; content: string }[] = [];

  let currentHeading = "BODY";
  let buf: string[] = [];

  const isHeading = (line: string) => {
    const trimmed = line.trim();
    // uppercase-ish + ends with ":" OR markdown heading
    return (
      /^#{1,4}\s+\S+/.test(trimmed) ||
      (/^[A-Z0-9 _\-]{3,}:$/.test(trimmed) && trimmed.length <= 80)
    );
  };

  const headingText = (line: string) => line.replace(/^#{1,4}\s+/, "").trim();

  for (const line of lines) {
    if (isHeading(line)) {
      // flush previous
      const content = buf.join("\n").trim();
      if (content) sections.push({ heading: currentHeading, content });
      currentHeading = headingText(line).replace(/:$/, "");
      buf = [];
    } else {
      buf.push(line);
    }
  }

  const last = buf.join("\n").trim();
  if (last) sections.push({ heading: currentHeading, content: last });

  return sections;
}
