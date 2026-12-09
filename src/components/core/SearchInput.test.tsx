import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import { locales } from '@/locales/locale-config';
import SearchInput from './SearchInput';

const Controlled: React.FC<{ onClear?: () => void }> = ({ onClear }) => {
  const [value, setValue] = React.useState('');
  return (
    <IntlProvider locale="en" messages={locales.en} onError={() => {}}>
      <SearchInput value={value} onValueChange={setValue} onClear={onClear} />
    </IntlProvider>
  );
};

describe('SearchInput', () => {
  it('is a named search box with a clear button once it has text', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<Controlled onClear={onClear} />);

    const input = screen.getByRole('searchbox', { name: 'Search' });
    expect(input).toHaveAttribute('placeholder', 'Search...');
    expect(
      screen.queryByRole('button', { name: 'Clear search' }),
    ).not.toBeInTheDocument();

    await user.type(input, 'bus');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole('button', { name: 'Clear search' }),
    ).not.toBeInTheDocument();
  });

  it('clears on Escape', async () => {
    const user = userEvent.setup();
    render(<Controlled />);

    const input = screen.getByRole('searchbox');
    await user.type(input, 'tram{Escape}');

    expect(input).toHaveValue('');
  });
});
