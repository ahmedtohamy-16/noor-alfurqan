import { describe, expect, it } from 'vitest';
import { shouldClearLinkHighlight } from './verseHighlightRules';
describe('verse link highlight', () => {
  it('clears ayah of the day highlight when another ayah plays', () => {
    expect(shouldClearLinkHighlight(18, 10, 18, 12, true)).toBe(true);
    expect(shouldClearLinkHighlight(18, 10, 18, 10, true)).toBe(false);
    expect(shouldClearLinkHighlight(18, 10, 18, 12, false)).toBe(false);
  });
});