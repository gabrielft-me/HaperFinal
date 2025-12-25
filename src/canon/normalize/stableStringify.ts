// Garante que o JSON stringify seja determinístico e seguro contra undefined
export function stableStringify(obj: any): string {
  if (obj === undefined) return 'null';
  if (obj === null || typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) return `[${obj.map(stableStringify).join(',')}]`;
  return `{${Object.keys(obj).sort().map((k) => {
      const val = stableStringify(obj[k]);
      return JSON.stringify(k) + ':' + val;
  }).join(',')}}`;
}
