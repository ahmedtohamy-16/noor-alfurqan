/**
 * Turns a "?a=1&b=x" query into the search object the router expects.
 * The router JSON-encodes search values, so a numeric string would be written
 * to the URL as %22114%22; passing the number keeps the link as ?ayah=114.
 */
export function searchFromQuery(query: string | URLSearchParams): Record<string, string | number | boolean> {
  const params = typeof query === "string" ? new URLSearchParams(query) : query;
  const out: Record<string, string | number | boolean> = {};
  params.forEach((value, key) => {
    if (/^(0|[1-9]\d{0,14})$/.test(value)) out[key] = Number(value);
    else if (value === "true" || value === "false") out[key] = value === "true";
    else out[key] = value;
  });
  return out;
}

/** Canonical in-app link to one ayah. */
export const ayahPath = (surah: number | string, ayah: number | string) => `/surah/${surah}/${ayah}`;

/** Reads a query value written by older links that wrapped it in quotes. */
export const unquoteParam = (value: string | null) => (value === null ? null : value.replace(/^"(.*)"$/, "$1"));
