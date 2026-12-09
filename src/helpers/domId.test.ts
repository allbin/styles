import { describe, expect, it } from 'vitest';
import { toDomId } from './domId';

describe('toDomId', () => {
  it('keeps only selector-safe characters behind the prefix', () => {
    expect(toDomId('info', ':r1:')).toBe('info-r1');
    expect(toDomId('info', '«r2»')).toBe('info-r2');
    expect(toDomId('chip', '_r_3_')).toBe('chip-_r_3_');
  });

  it('yields an id that works in a query selector', () => {
    const id = toDomId('info', ':r4:');
    const element = document.createElement('div');
    element.id = id;
    document.body.append(element);

    expect(document.querySelector(`#${id}`)).toBe(element);
    element.remove();
  });
});
