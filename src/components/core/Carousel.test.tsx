import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import { locales } from '@/locales/locale-config';
import Carousel from './Carousel';

const Controlled: React.FC<{ initial?: number }> = ({ initial = 0 }) => {
  const [index, setIndex] = React.useState(initial);
  return (
    <IntlProvider locale="en" messages={locales.en} onError={() => {}}>
      <Carousel index={index} onChange={setIndex} aria-label="Photos">
        <div>First</div>
        <div>Second</div>
        <div>Third</div>
      </Carousel>
    </IntlProvider>
  );
};

describe('Carousel', () => {
  it('steps through the slides and wraps at both ends', async () => {
    const user = userEvent.setup();
    render(<Controlled />);

    expect(screen.getByRole('region', { name: 'Photos' })).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: 'Slide 1 of 3' }),
    ).toHaveTextContent('First');

    await user.click(screen.getByRole('button', { name: 'Previous slide' }));
    expect(screen.getByText('Third')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.queryByText('Third')).not.toBeInTheDocument();
  });

  it('jumps with the dots and marks the current one', async () => {
    const user = userEvent.setup();
    render(<Controlled />);

    await user.click(screen.getByRole('button', { name: 'Go to slide 2' }));

    expect(screen.getByText('Second')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Go to slide 2' }),
    ).toHaveAttribute('aria-current', 'true');
    expect(
      screen.getByRole('button', { name: 'Go to slide 1' }),
    ).not.toHaveAttribute('aria-current');
  });

  it('shows the last slide for an index past the end', () => {
    render(<Controlled initial={7} />);

    expect(screen.getByText('Third')).toBeInTheDocument();
  });
});
