import { describe, expect, it } from 'vitest';
import { csvRows } from '../../supabase/functions/_shared/hadithStream';
import { mapHadithRows } from '../../supabase/functions/_shared/hadithRows';
import fixture from './fixtures/bukhari-first-two.csv?raw';
const stream = (text: string, size: number) => new ReadableStream<Uint8Array>({ start(controller) { const bytes = new TextEncoder().encode(text); for (let i = 0; i < bytes.length; i += size) controller.enqueue(bytes.slice(i, i + size)); controller.close(); } });
describe('streaming hadith source', () => {
  it('preserves Arabic, embedded newlines and escaped quotes across byte boundaries', async () => {
    const rows = []; for await (const row of csvRows(stream('"2","متن، صحيح","شرح; فاصلة, واقتباس ""صحيح""\nسطر ثان"\r\n', 3))) rows.push(row);
    expect(rows).toEqual([['2', 'متن، صحيح', 'شرح; فاصلة, واقتباس "صحيح"\nسطر ثان']]);
  });
  it('retains the verified first two original hadiths without mapping a whole collection', async () => {
    const rows = []; for await (const row of csvRows(stream(fixture, 101))) rows.push(row);
    const mapped = mapHadithRows(rows, 'bukhari'); expect(mapped.map(h => h.hadithNumber)).toEqual([1, 2]); expect(mapped[1]?.text).toContain('عَائِشَةَ');
  });
});
