import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { locales } from '@/locales/locale-config';
import InfoTooltip from './InfoTooltip';

const renderInEnglish = (ui: React.ReactElement) =>
  render(
    <IntlProvider locale="en" messages={locales.en} onError={() => {}}>
      {ui}
    </IntlProvider>,
  );

describe('InfoTooltip', () => {
  it('is a button named "More information" and described by the content', () => {
    renderInEnglish(<InfoTooltip content={'First line\nSecond line'} />);

    const button = screen.getByRole('button', { name: 'More information' });
    expect(button).toHaveAccessibleDescription('First line Second line');
    expect(button.getAttribute('data-tooltip-id')).toMatch(
      /^info-[a-zA-Z0-9_-]+-tooltip$/,
    );
    // Not given as the button's id, which would make Button add a tooltip.
    expect(button).not.toHaveAttribute('id');
  });

  it('takes a label and an id', () => {
    renderInEnglish(
      <InfoTooltip id="pricing" label="About pricing" content="Per month" />,
    );

    expect(
      screen.getByRole('button', { name: 'About pricing' }),
    ).toHaveAttribute('data-tooltip-id', 'pricing-tooltip');
  });
});
