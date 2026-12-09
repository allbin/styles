import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAnimations } from '@/stores/animations';
import { useAutoAnimateConditional } from './useAutoAnimateConditional';

const enable = vi.fn();
const ref = vi.fn();

vi.mock('@formkit/auto-animate/react', () => ({
  useAutoAnimate: () => [ref, enable],
}));

describe('useAutoAnimateConditional', () => {
  afterEach(() => {
    act(() => useAnimations.getState().setMode('system'));
    enable.mockClear();
  });

  it('returns auto-animate’s ref and switches it with the animation setting', () => {
    act(() => useAnimations.getState().setMode('enabled'));
    const { result } = renderHook(() => useAutoAnimateConditional());

    expect(result.current[0]).toBe(ref);
    expect(enable).toHaveBeenLastCalledWith(true);

    act(() => useAnimations.getState().setMode('disabled'));
    expect(enable).toHaveBeenLastCalledWith(false);

    act(() => useAnimations.getState().setMode('enabled'));
    expect(enable).toHaveBeenLastCalledWith(true);
  });
});
