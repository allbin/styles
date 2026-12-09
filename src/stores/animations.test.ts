import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Ported from trafikportalen-ui (src/__tests__/stores/animations.test.ts).

const originalMatchMedia = window.matchMedia;
let reducedMotion = false;
let changeListeners: (() => void)[] = [];

const stubReducedMotion = (prefersReducedMotion: boolean) => {
  reducedMotion = prefersReducedMotion;
  window.matchMedia = (query: string) =>
    ({
      matches:
        query.includes('prefers-reduced-motion: reduce') && reducedMotion,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: (_: string, listener: () => void) => {
        changeListeners.push(listener);
      },
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList;
};

/** The OS setting changes while the app is open. */
const changeSystemSetting = (prefersReducedMotion: boolean) => {
  reducedMotion = prefersReducedMotion;
  changeListeners.forEach((listener) => listener());
};

/** A fresh module graph and an untouched <html> element, like reopening the browser. */
const loadApp = async () => {
  vi.resetModules();
  changeListeners = [];
  document.documentElement.classList.remove('no-animations');
  const { useAnimations } = await import('@/stores/animations');
  return useAnimations;
};

const storedMode = () =>
  (
    JSON.parse(localStorage.getItem('animations-storage') ?? 'null') as {
      state: { mode: string };
    } | null
  )?.state.mode;

const animationsOff = () =>
  document.documentElement.classList.contains('no-animations');

describe('animations store', () => {
  beforeEach(() => {
    localStorage.clear();
    stubReducedMotion(false);
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    document.documentElement.classList.remove('no-animations');
  });

  it('follows the system animation setting by default', async () => {
    stubReducedMotion(true);
    const useAnimations = await loadApp();

    expect(useAnimations.getState().mode).toBe('system');
    expect(useAnimations.getState().enabled).toBe(false);
    expect(animationsOff()).toBe(true);
  });

  it('follows a change to the system setting while on system, but not when overridden', async () => {
    const useAnimations = await loadApp();

    changeSystemSetting(true);
    expect(useAnimations.getState().enabled).toBe(false);
    expect(animationsOff()).toBe(true);

    useAnimations.getState().setMode('enabled');
    changeSystemSetting(false);
    changeSystemSetting(true);
    expect(useAnimations.getState().enabled).toBe(true);
    expect(animationsOff()).toBe(false);
  });

  it('turning animations off applies it and remembers it after the browser is reopened', async () => {
    const useAnimations = await loadApp();

    useAnimations.getState().setMode('disabled');

    expect(animationsOff()).toBe(true);
    expect(storedMode()).toBe('disabled');

    const reopened = await loadApp();
    expect(reopened.getState().mode).toBe('disabled');
    expect(reopened.getState().enabled).toBe(false);
    expect(animationsOff()).toBe(true);
  });

  it('turning animations on applies it and remembers it even when the system prefers reduced motion', async () => {
    stubReducedMotion(true);
    const useAnimations = await loadApp();

    useAnimations.getState().setMode('enabled');

    expect(animationsOff()).toBe(false);
    expect(storedMode()).toBe('enabled');

    const reopened = await loadApp();
    expect(reopened.getState().mode).toBe('enabled');
    expect(reopened.getState().enabled).toBe(true);
    expect(animationsOff()).toBe(false);
  });

  it('remembers following the system and re-evaluates it against the current system setting after reopening', async () => {
    const useAnimations = await loadApp();
    useAnimations.getState().setMode('disabled');
    useAnimations.getState().setMode('system');

    expect(storedMode()).toBe('system');
    expect(animationsOff()).toBe(false);

    stubReducedMotion(true);
    const reopened = await loadApp();
    expect(reopened.getState().mode).toBe('system');
    expect(reopened.getState().enabled).toBe(false);
    expect(animationsOff()).toBe(true);
  });

  it('toggleEnabled switches between on and off', async () => {
    const useAnimations = await loadApp();

    useAnimations.getState().toggleEnabled();
    expect(useAnimations.getState().mode).toBe('disabled');
    expect(animationsOff()).toBe(true);

    useAnimations.getState().toggleEnabled();
    expect(useAnimations.getState().mode).toBe('enabled');
    expect(animationsOff()).toBe(false);
  });
});
