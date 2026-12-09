import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import Badge from './Badge';

describe('Badge', () => {
  it('hides the bubble when the count is zero', () => {
    renderWithProviders(
      <Badge content={0}>
        <span>Inbox</span>
      </Badge>,
    );

    expect(screen.getByText('Inbox')).toBeInTheDocument();
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('can show a zero, in a colour and with extra classes', () => {
    renderWithProviders(
      <Badge content={0} showZero color="red" badgeClassName="ring-2">
        <span>Inbox</span>
      </Badge>,
    );

    expect(screen.getByText('0')).toHaveClass('bg-red-600', 'ring-2');
  });

  it('caps large counts', () => {
    renderWithProviders(
      <Badge content={150}>
        <span>Inbox</span>
      </Badge>,
    );

    expect(screen.getByText('99+')).toBeInTheDocument();
  });

  it('reads the label instead of the bare number', () => {
    renderWithProviders(
      <Badge content={3} label="3 unread messages">
        <span>Inbox</span>
      </Badge>,
    );

    expect(screen.getByText('3')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('3 unread messages')).toHaveClass('sr-only');
  });
});
