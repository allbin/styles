import { describe, expect, it } from 'vitest';
import { cn } from './classnames';

describe('cn', () => {
  it('lets a later utility override a conflicting earlier one', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });

  it('keeps a font size and a theme text colour, which do not conflict', () => {
    expect(cn('text-sm', 'text-text-700')).toBe('text-sm text-text-700');
  });

  it('lets a later text colour override a theme text colour', () => {
    expect(cn('text-text-700', 'text-red-600')).toBe('text-red-600');
  });

  it('drops falsy values and flattens arrays', () => {
    const disabled = false;
    expect(cn('flex', disabled && 'opacity-50', ['gap-2', undefined])).toBe(
      'flex gap-2',
    );
  });
});
