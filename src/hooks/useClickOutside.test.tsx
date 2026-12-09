import React, { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import useClickOutside from './useClickOutside';

const Harness: React.FC<{
  clickEnabled: boolean;
  onOutside: (event: MouseEvent | TouchEvent) => void;
  extraRef?: boolean;
}> = ({ clickEnabled, onOutside, extraRef = false }) => {
  const insideRef = useRef<HTMLDivElement>(null);
  const otherRef = useRef<HTMLDivElement>(null);
  // Inline array and handler, as the components pass them.
  useClickOutside(
    extraRef ? [insideRef, otherRef] : [insideRef],
    clickEnabled,
    (event) => onOutside(event),
  );

  return (
    <div>
      <div ref={insideRef} data-testid="inside">
        inside
      </div>
      {extraRef && (
        <div ref={otherRef} data-testid="also-inside">
          also inside
        </div>
      )}
      <div data-testid="outside">outside</div>
    </div>
  );
};

describe('useClickOutside', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls the handler for an outside press while listening', async () => {
    const onOutside = vi.fn();
    const { user } = renderWithProviders(
      <Harness clickEnabled={false} onOutside={onOutside} />,
    );

    await user.click(screen.getByTestId('outside'));

    expect(onOutside).toHaveBeenCalledTimes(1);
  });

  it('does not call the handler for a press inside a watched ref', async () => {
    const onOutside = vi.fn();
    const { user } = renderWithProviders(
      <Harness clickEnabled={false} onOutside={onOutside} extraRef />,
    );

    await user.click(screen.getByTestId('inside'));
    await user.click(screen.getByTestId('also-inside'));

    expect(onOutside).not.toHaveBeenCalled();
  });

  it('does not listen when clickEnabled is true', async () => {
    const onOutside = vi.fn();
    const { user } = renderWithProviders(
      <Harness clickEnabled onOutside={onOutside} />,
    );

    await user.click(screen.getByTestId('outside'));

    expect(onOutside).not.toHaveBeenCalled();
  });

  it('removes its listeners on unmount', async () => {
    const onOutside = vi.fn();
    const { user, unmount } = renderWithProviders(
      <Harness clickEnabled={false} onOutside={onOutside} />,
    );

    unmount();
    await user.click(document.body);

    expect(onOutside).not.toHaveBeenCalled();
  });

  it('keeps one subscription across renders and calls the latest handler', async () => {
    const addListener = vi.spyOn(document, 'addEventListener');
    const first = vi.fn();
    const second = vi.fn();
    const { user, rerender } = renderWithProviders(
      <Harness clickEnabled={false} onOutside={first} />,
    );
    const subscriptions = () =>
      addListener.mock.calls.filter(([type]) => type === 'mousedown').length;
    const afterMount = subscriptions();

    rerender(<Harness clickEnabled={false} onOutside={second} />);
    rerender(<Harness clickEnabled={false} onOutside={second} />);
    expect(subscriptions()).toBe(afterMount);

    await user.click(screen.getByTestId('outside'));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
