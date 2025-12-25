export interface TokenCounter {
  count(text: string): number;
  split(text: string): string[];
  join(tokens: string[]): string;
}

export class HeuristicTokenCounter implements TokenCounter {
  // Stable "token" units for chunking. Not real model tokens.
  split(text: string): string[] {
    // Keep whitespace as separators; split by spaces/newlines
    if (!text) return [];
    return text
      .replace(/\r\n/g, "\n")
      .split(/\s+/g)
      .filter(Boolean);
  }
  join(tokens: string[]): string {
    return tokens.join(" ");
  }
  count(text: string): number {
    return this.split(text).length;
  }
}
