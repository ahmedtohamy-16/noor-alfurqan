/** Incremental RFC-4180 reader: retain one CSV row rather than the entire collection. */
export async function* csvRows(stream: ReadableStream<Uint8Array>): AsyncGenerator<string[]> {
  const reader = stream.getReader(); const decoder = new TextDecoder();
  let row: string[] = [], field = '', quoted = false, afterQuote = false;
  function consume(char: string): string[] | undefined {
    if (quoted) {
      if (afterQuote) {
        if (char === '"') { field += '"'; afterQuote = false; return; }
        quoted = false; afterQuote = false;
      } else { if (char === '"') afterQuote = true; else field += char; return; }
    }
    if (char === '"' && !field) { quoted = true; return; }
    if (char === ',') { row.push(field); field = ''; return; }
    if (char === '\n') { row.push(field.replace(/\r$/, '')); const result = row; row = []; field = ''; return result; }
    field += char;
  }
  try {
    while (true) {
      const chunk = await reader.read();
      const text = decoder.decode(chunk.value, { stream: !chunk.done });
      for (const char of text) { const result = consume(char); if (result) yield result; }
      if (chunk.done) break;
    }
    if (field || row.length) { row.push(field.replace(/\r$/, '')); yield row; }
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}
