import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import Skeleton from './Skeleton';

describe('Skeleton', () => {
  it('is a hidden text line by default', () => {
    const { container } = renderWithProviders(<Skeleton />);

    const skeleton = container.firstElementChild;
    expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    expect(skeleton).toHaveClass('h-[1em]', 'animate-pulse');
  });

  it('lets classes size the circle and block variants', () => {
    const { container, rerender } = renderWithProviders(
      <Skeleton variant="circle" className="size-6" />,
    );
    expect(container.firstElementChild).toHaveClass('rounded-full', 'size-6');
    expect(container.firstElementChild).not.toHaveClass('size-10');

    rerender(<Skeleton variant="block" className="h-40" />);
    expect(container.firstElementChild).toHaveClass('w-full', 'h-40');
    expect(container.firstElementChild).not.toHaveClass('h-24');
  });
});
