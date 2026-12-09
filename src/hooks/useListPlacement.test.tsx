import React, { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import { ListPlacementContainerContext } from '@/contexts/ListPlacementContainerContext';
import useListPlacement, { calculateListPlacement } from './useListPlacement';

describe('calculateListPlacement', () => {
  it('opens below at full height when there is room below', () => {
    expect(
      calculateListPlacement({
        spaceBelow: 400,
        spaceAbove: 50,
        contentHeight: 300,
        maxHeight: 256,
      }),
    ).toEqual({ placeAbove: false, maxListHeight: null });
  });

  it('flips above when only the space above fits the list', () => {
    expect(
      calculateListPlacement({
        spaceBelow: 100,
        spaceAbove: 400,
        contentHeight: 300,
        maxHeight: 256,
      }),
    ).toEqual({ placeAbove: true, maxListHeight: null });
  });

  it('caps the list on the roomier side when it fits nowhere', () => {
    expect(
      calculateListPlacement({
        spaceBelow: 120,
        spaceAbove: 200,
        contentHeight: 900,
      }),
    ).toEqual({ placeAbove: true, maxListHeight: 180 });
  });

  it('never shrinks below the minimum height', () => {
    expect(
      calculateListPlacement({
        spaceBelow: 60,
        spaceAbove: 40,
        contentHeight: 900,
        maxHeight: 256,
      }),
    ).toEqual({ placeAbove: false, maxListHeight: 120 });
  });
});

const Harness: React.FC<{
  isOpen: boolean;
  maxHeight?: number;
  containerRef?: React.RefObject<HTMLElement | null>;
}> = ({ isOpen, maxHeight, containerRef }) => {
  const anchorRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { placeAbove, maxListHeight } = useListPlacement({
    isOpen,
    anchorRef,
    listRef,
    containerRef,
    maxHeight,
  });

  return (
    <div>
      <div ref={anchorRef} data-testid="anchor" />
      <div ref={listRef} data-testid="list">
        {placeAbove ? 'above' : 'below'}:{maxListHeight ?? 'null'}
      </div>
    </div>
  );
};

const mockBox = (
  element: HTMLElement,
  rect: { top: number; bottom: number },
  scrollHeight?: number,
) => {
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, rect.top, 100, rect.bottom - rect.top),
  );
  if (scrollHeight !== undefined) {
    Object.defineProperty(element, 'scrollHeight', {
      configurable: true,
      value: scrollHeight,
    });
  }
};

const setViewportHeight = (height: number) => {
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: height,
  });
};

describe('useListPlacement', () => {
  const originalInnerHeight = window.innerHeight;

  afterEach(() => {
    setViewportHeight(originalInnerHeight);
    vi.restoreAllMocks();
  });

  it('does not measure while closed', () => {
    setViewportHeight(400);
    renderWithProviders(<Harness isOpen={false} />);

    expect(screen.getByTestId('list')).toHaveTextContent('below:null');
  });

  it('opens below when there is room under the field', () => {
    setViewportHeight(768);
    const { rerender } = renderWithProviders(<Harness isOpen={false} />);
    mockBox(screen.getByTestId('anchor'), { top: 100, bottom: 140 });
    mockBox(screen.getByTestId('list'), { top: 140, bottom: 340 }, 200);

    rerender(<Harness isOpen />);

    expect(screen.getByTestId('list')).toHaveTextContent('below:null');
  });

  it('opens above when only the space over the field is enough', () => {
    setViewportHeight(768);
    const { rerender } = renderWithProviders(<Harness isOpen={false} />);
    mockBox(screen.getByTestId('anchor'), { top: 600, bottom: 640 });
    mockBox(screen.getByTestId('list'), { top: 400, bottom: 600 }, 200);

    rerender(<Harness isOpen />);

    expect(screen.getByTestId('list')).toHaveTextContent('above:null');
  });

  it('caps height on the side with more room when neither side fits', () => {
    setViewportHeight(400);
    const { rerender } = renderWithProviders(<Harness isOpen={false} />);
    mockBox(screen.getByTestId('anchor'), { top: 150, bottom: 190 });
    mockBox(screen.getByTestId('list'), { top: 190, bottom: 400 }, 300);

    rerender(<Harness isOpen />);

    // spaceBelow=210, spaceAbove=150, neither fits 320. usableBelow=190.
    expect(screen.getByTestId('list')).toHaveTextContent('below:190');
  });

  it('uses maxHeight when deciding whether the list already fits', () => {
    setViewportHeight(400);
    const { rerender } = renderWithProviders(
      <Harness isOpen={false} maxHeight={50} />,
    );
    mockBox(screen.getByTestId('anchor'), { top: 150, bottom: 190 });
    mockBox(screen.getByTestId('list'), { top: 190, bottom: 400 }, 300);

    rerender(<Harness isOpen maxHeight={50} />);

    // desiredHeight is capped to 50, which fits below, so no extra shrink.
    expect(screen.getByTestId('list')).toHaveTextContent('below:null');
  });

  describe('container from ListPlacementContainerContext', () => {
    // A short scroll container (top 0, bottom 300) inside a tall viewport: a
    // field at 200-240 has room below it in the viewport but not inside the
    // container, so the provided container flips the list above.
    const container = document.createElement('div');
    const containerRef = { current: container };
    const otherContainer = document.createElement('div');
    const otherRef = { current: otherContainer };

    const open = (ui: (isOpen: boolean) => React.ReactElement) => {
      setViewportHeight(1000);
      vi.spyOn(container, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(0, 0, 100, 300),
      );
      vi.spyOn(otherContainer, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(0, 0, 100, 1000),
      );
      const { rerender } = renderWithProviders(ui(false));
      mockBox(screen.getByTestId('anchor'), { top: 200, bottom: 240 });
      mockBox(screen.getByTestId('list'), { top: 240, bottom: 390 }, 150);
      rerender(ui(true));
      return screen.getByTestId('list');
    };

    it('measures against the provided container', () => {
      const list = open((isOpen) => (
        <ListPlacementContainerContext.Provider value={containerRef}>
          <Harness isOpen={isOpen} />
        </ListPlacementContainerContext.Provider>
      ));

      // spaceBelow=60 in the container, spaceAbove=200 fits the 150px list.
      expect(list).toHaveTextContent('above:null');
    });

    it('lets an explicit containerRef win over the context', () => {
      const list = open((isOpen) => (
        <ListPlacementContainerContext.Provider value={containerRef}>
          <Harness isOpen={isOpen} containerRef={otherRef} />
        </ListPlacementContainerContext.Provider>
      ));

      expect(list).toHaveTextContent('below:null');
    });

    it('uses the viewport when a nearer provider gives null, as a dialog does', () => {
      const list = open((isOpen) => (
        <ListPlacementContainerContext.Provider value={containerRef}>
          <ListPlacementContainerContext.Provider value={null}>
            <Harness isOpen={isOpen} />
          </ListPlacementContainerContext.Provider>
        </ListPlacementContainerContext.Provider>
      ));

      expect(list).toHaveTextContent('below:null');
    });
  });
});
