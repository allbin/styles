import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { locales } from '@/locales/locale-config';
import { useAnimations } from '@/stores/animations';
import LinearProgress from './LinearProgress';

// Rendered in English, so the names below are the English messages.
const renderInEnglish = (ui: React.ReactElement) =>
  render(
    <IntlProvider locale="en" messages={locales.en} onError={() => {}}>
      {ui}
    </IntlProvider>,
  );

describe('LinearProgress', () => {
  it('reports a clamped value', () => {
    const { rerender } = renderInEnglish(
      <LinearProgress value={40} aria-label="Upload" />,
    );

    const bar = screen.getByRole('progressbar', { name: 'Upload' });
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');

    rerender(
      <IntlProvider locale="en" messages={locales.en} onError={() => {}}>
        <LinearProgress value={140} aria-label="Upload" />
      </IntlProvider>,
    );
    expect(bar).toHaveAttribute('aria-valuenow', '100');
  });

  it('is an indeterminate, named "Loading" bar without a value', () => {
    renderInEnglish(<LinearProgress />);

    const bar = screen.getByRole('progressbar', { name: 'Loading' });
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).not.toHaveAttribute('aria-valuemax');
  });

  describe('indeterminate slide', () => {
    const originalAnimate = HTMLElement.prototype.animate;
    const originalMatchMedia = window.matchMedia;
    const animate = vi.fn(() => ({ cancel: vi.fn() }) as unknown as Animation);

    const preferReducedMotion = (reduce: boolean) => {
      window.matchMedia = ((query: string) => ({
        matches: reduce && query.includes('prefers-reduced-motion: reduce'),
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      })) as unknown as typeof window.matchMedia;
    };

    afterEach(() => {
      HTMLElement.prototype.animate = originalAnimate;
      window.matchMedia = originalMatchMedia;
      animate.mockClear();
      act(() => useAnimations.getState().setMode('system'));
    });

    it('does not slide when animations are turned off', () => {
      HTMLElement.prototype.animate = animate;
      preferReducedMotion(false);
      act(() => useAnimations.getState().setMode('disabled'));

      renderInEnglish(<LinearProgress />);

      expect(animate).not.toHaveBeenCalled();
    });

    it('slides when animations are turned on, even if the OS prefers reduced motion', () => {
      HTMLElement.prototype.animate = animate;
      preferReducedMotion(true);
      act(() => useAnimations.getState().setMode('enabled'));

      renderInEnglish(<LinearProgress />);

      expect(animate).toHaveBeenCalledTimes(1);
    });
  });
});
