/**
 * Builds an element id from a `useId()` value.
 *
 * `useId` output contains punctuation that varies between React versions
 * (`:r1:`, `«r1»`, `_r_1_`), which is unsafe in attribute selectors and awkward
 * in derived ids such as `<id>-tooltip`. Only characters that need no escaping
 * are kept, behind a readable prefix.
 */
export const toDomId = (prefix: string, generatedId: string): string =>
  `${prefix}-${generatedId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
