import { createContext, type RefObject, useContext } from 'react';

/**
 * The scroll container a popup list (Dropdown, Autocomplete) is kept inside
 * of. Provided by whatever owns the nearest scrolling element (a page body, a
 * side panel), so a list opened near its bottom edge flips above or shrinks
 * instead of being clipped. `null` means the viewport, which is also what a
 * dialog provides to shadow a container of the page behind it.
 *
 * An explicit `containerRef` prop on the list's component wins over this.
 */
export const ListPlacementContainerContext =
  createContext<RefObject<HTMLElement | null> | null>(null);

export const useListPlacementContainer = () =>
  useContext(ListPlacementContainerContext);
