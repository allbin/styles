import { RefObject, useLayoutEffect, useState } from 'react';
import { useListPlacementContainer } from '@/contexts/ListPlacementContainerContext';

// Leaves some air between the list and the edge it is measured against.
const EDGE_BUFFER = 20;
// A list squeezed into a tight space still shows a couple of rows.
const MIN_LIST_HEIGHT = 120;

interface ListPlacementOptions {
  isOpen: boolean;
  // The element the list is anchored to, normally the field itself.
  anchorRef: RefObject<HTMLElement | null>;
  listRef: RefObject<HTMLElement | null>;
  // The element the list is kept inside of. Falls back to the nearest
  // `ListPlacementContainerContext`, then to the viewport.
  containerRef?: RefObject<HTMLElement | null>;
  // Upper bound for the list height in px, unbounded when omitted.
  maxHeight?: number;
}

export interface ListPlacement {
  placeAbove: boolean;
  // Height cap in px, null while the list fits without being shrunk.
  maxListHeight: number | null;
}

export interface ListPlacementInput {
  // Distance from the anchor's bottom edge to the container's bottom edge.
  spaceBelow: number;
  // Distance from the container's top edge to the anchor's top edge.
  spaceAbove: number;
  // Full height the list wants, before any cap.
  contentHeight: number;
  // Upper bound for the list height in px, unbounded when omitted.
  maxHeight?: number;
}

/**
 * The placement decision on its own, so it can be reasoned about without a
 * DOM: below when the list fits there, above when it only fits above, and
 * capped to whichever side has more room when it fits nowhere.
 */
export const calculateListPlacement = ({
  spaceBelow,
  spaceAbove,
  contentHeight,
  maxHeight,
}: ListPlacementInput): ListPlacement => {
  const cap = maxHeight ?? Infinity;
  const desiredHeight = Math.min(cap, contentHeight);
  const requiredSpace = desiredHeight + EDGE_BUFFER;

  if (spaceBelow >= requiredSpace || spaceAbove >= requiredSpace) {
    return { placeAbove: spaceBelow < requiredSpace, maxListHeight: null };
  }

  const usableBelow = Math.max(MIN_LIST_HEIGHT, spaceBelow - EDGE_BUFFER);
  const usableAbove = Math.max(MIN_LIST_HEIGHT, spaceAbove - EDGE_BUFFER);
  const above = usableAbove > usableBelow;

  return {
    placeAbove: above,
    maxListHeight: Math.min(cap, above ? usableAbove : usableBelow),
  };
};

/**
 * Decides whether a popup list opens below or above its anchor, and how tall it
 * may be, based on the space left inside the container. Recalculates while the
 * list is open since scrolling, resizing and filtering all change the answer.
 */
const useListPlacement = ({
  isOpen,
  anchorRef,
  listRef,
  containerRef,
  maxHeight,
}: ListPlacementOptions): ListPlacement => {
  const [placeAbove, setPlaceAbove] = useState(false);
  const [maxListHeight, setMaxListHeight] = useState<number | null>(null);
  const contextContainerRef = useListPlacementContainer();
  const effectiveContainerRef = containerRef ?? contextContainerRef;

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    const calculatePlacement = () => {
      const anchor = anchorRef.current;
      const list = listRef.current;
      if (!anchor || !list) {
        return;
      }

      const container = effectiveContainerRef?.current;
      const containerRect = container
        ? container.getBoundingClientRect()
        : new DOMRect(0, 0, window.innerWidth, window.innerHeight);
      const anchorRect = anchor.getBoundingClientRect();

      // scrollHeight reports the full content height even while the list is
      // capped, so the list can grow back once there is room for it again.
      const placement = calculateListPlacement({
        spaceBelow: containerRect.bottom - anchorRect.bottom,
        spaceAbove: anchorRect.top - containerRect.top,
        contentHeight: list.scrollHeight,
        maxHeight,
      });
      setPlaceAbove(placement.placeAbove);
      setMaxListHeight(placement.maxListHeight);
    };

    calculatePlacement();

    const list = listRef.current;
    // Filtering and loading options change how much room the list asks for.
    const observer = new ResizeObserver(calculatePlacement);
    if (list) {
      observer.observe(list);
    }
    window.addEventListener('resize', calculatePlacement);
    window.addEventListener('scroll', calculatePlacement, true);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', calculatePlacement);
      window.removeEventListener('scroll', calculatePlacement, true);
    };
  }, [isOpen, anchorRef, listRef, effectiveContainerRef, maxHeight]);

  return { placeAbove, maxListHeight };
};

export default useListPlacement;
