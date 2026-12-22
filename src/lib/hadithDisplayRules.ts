/** Preview at a word boundary, preserving full source text for expansion/export. */
export function hadithPreview(text: string, limit = 220): string {
  if (text.length <= limit) return text;
  const end = text.lastIndexOf(' ', limit);
  return text.slice(0, end > 0 ? end : text.indexOf(' ', limit) > 0 ? text.indexOf(' ', limit) : text.length).trimEnd() + '…';
}
export function dailyHadithSeed(date: string): number {
  return date.split('-').reduce((sum, part) => sum + Number(part), 0);
}
