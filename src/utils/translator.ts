const cache = new Map<string, string>();

export async function translateToBangla(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  if (cache.has(trimmed)) return cache.get(trimmed)!;

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=bn&dt=t&q=${encodeURIComponent(
      trimmed.slice(0, 1800)
    )}`;
    const res = await fetch(url);
    if (!res.ok) return trimmed;
    const data = await res.json();
    const translated = Array.isArray(data?.[0])
      ? data[0].map((chunk: [string]) => chunk[0]).join('')
      : trimmed;
    cache.set(trimmed, translated);
    return translated;
  } catch {
    return trimmed;
  }
}
