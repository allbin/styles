import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { locales } from '@/locales/locale-config';
import LinearProgress from './LinearProgress';

// English, so the default names hold whether or not a Swedish translation
// exists yet.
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
});
