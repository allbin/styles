import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { IconChevronDown, IconXmark } from '@/icons';
import { cn } from '@/helpers/classnames';
import { createSearch } from '@/helpers/search';
import useClickOutside from '@/hooks/useClickOutside';
import useListPlacement from '@/hooks/useListPlacement';
import IconButton from './IconButton';
import Input from './Input';

// The height cap lives here rather than in a Tailwind class since the placement
// logic has to compare it against the space around the field.
const DEFAULT_MAX_OPTIONS_HEIGHT = 256;

/**
 * The first `max` matches. When the selected option is a match but would be
 * cut off, it takes the first slot, so the current choice stays in view.
 */
const limitOptions = (
  matches: AutocompleteOption[],
  max: number | undefined,
  selectedValue: string | undefined,
): AutocompleteOption[] => {
  if (!max || max < 1 || matches.length <= max) {
    return matches;
  }
  const selectedIndex =
    selectedValue === undefined
      ? -1
      : matches.findIndex((op) => op.value === selectedValue);
  if (selectedIndex < max) {
    return matches.slice(0, max);
  }
  return [matches[selectedIndex], ...matches.slice(0, max - 1)];
};

export interface AutocompleteOption {
  value: string;
  label: string;
  description?: React.ReactNode;
  endContent?: React.ReactNode;
  disabled?: boolean;
}

export interface AutocompleteProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'size'
> {
  id: string;
  options: AutocompleteOption[];
  placeholder: string;
  value?: string;
  label?: string;
  helperText?: string;
  helperTextReserveSpace?: boolean;
  error?: string;
  disabled?: boolean;
  // Accepts whatever is typed as the value instead of only the option values.
  freeSolo?: boolean;
  // Swaps the chevron (or a custom endAdornment) for a button that empties the
  // value while there is one, and puts focus back in the field.
  clearable?: boolean;
  // Renders at most this many matches, with a note asking the user to refine
  // the search. Keeps long lists fast to render and short enough to read.
  maxVisibleOptions?: number;
  // Fixed height of the options list in px. Replaces the default height cap, so
  // it can be taller as well as shorter than that cap.
  optionsContainerHeight?: number;
  startAdornment?: React.ReactNode;
  endAdornment?: React.ReactNode;
  // The element the options list is kept inside of, defaults to the viewport.
  containerRef?: React.RefObject<HTMLElement | null>;
  onValueChange: (value: string) => void;
  onSearchChange?: (search: string) => void;
}

const Autocomplete = React.forwardRef<HTMLInputElement, AutocompleteProps>(
  (
    {
      id,
      options,
      placeholder,
      value,
      label,
      helperText,
      helperTextReserveSpace,
      error,
      disabled = false,
      freeSolo = false,
      clearable = false,
      maxVisibleOptions,
      optionsContainerHeight,
      startAdornment,
      endAdornment,
      containerRef,
      onValueChange,
      onSearchChange,
      className,
      ...props
    },
    ref,
  ) => {
    const intl = useIntl();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const optionsRef = useRef<HTMLDivElement>(null);
    const optionRefs = useRef<(HTMLDivElement | null)[]>([]);

    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [focusedIndex, setFocusedIndex] = useState(-1);

    const heightCap = optionsContainerHeight ?? DEFAULT_MAX_OPTIONS_HEIGHT;

    const { placeAbove, maxListHeight } = useListPlacement({
      isOpen,
      anchorRef: wrapperRef,
      listRef: optionsRef,
      containerRef,
      maxHeight: heightCap,
    });

    const setInputRef = useCallback(
      (node: HTMLInputElement | HTMLTextAreaElement | null) => {
        inputRef.current = node as HTMLInputElement | null;
        if (typeof ref === 'function') {
          ref(node as HTMLInputElement | null);
        } else if (ref) {
          ref.current = node as HTMLInputElement;
        }
      },
      [ref],
    );

    const optionForValue = useMemo(
      () => options.find((op) => op.value === value),
      [options, value],
    );

    // Options change while the user types when they come from a search, so the
    // selected option can drop out of them. The last one seen for the value is
    // kept so its label stays in the field.
    const [knownSelected, setKnownSelected] = useState(optionForValue);
    if (optionForValue && optionForValue !== knownSelected) {
      setKnownSelected(optionForValue);
    }
    const selectedOption =
      optionForValue ??
      (knownSelected?.value === value ? knownSelected : undefined);

    // While the list is closed the field shows the committed selection, so an
    // abandoned search never lingers. A free solo field falls back to the raw
    // value since that value need not match an option.
    const committedDisplay =
      selectedOption?.label ?? (freeSolo ? (value ?? '') : '');
    const displayValue = isOpen ? search : committedDisplay;

    // The last search string reported through onSearchChange.
    const lastReportedSearch = useRef('');

    // Indexes the labels once per options list, not on every keystroke.
    const searchOptions = useMemo(
      () => createSearch(options, (option) => [option.label]),
      [options],
    );

    const matchingOptions = useMemo(() => {
      const query = search.trim();
      // An untouched field shows every option instead of filtering on the label
      // of the already selected option, or on a free solo value typed earlier.
      if (
        !query ||
        query === selectedOption?.label ||
        (freeSolo && query === value?.trim())
      ) {
        return options;
      }
      return searchOptions(query);
    }, [searchOptions, search, options, selectedOption, freeSolo, value]);

    // Only the rendered matches can be navigated to, so the keyboard and the
    // pointer reach the same options.
    const visibleOptions = useMemo(
      () => limitOptions(matchingOptions, maxVisibleOptions, value),
      [matchingOptions, maxVisibleOptions, value],
    );
    const isTruncated = visibleOptions.length < matchingOptions.length;

    const closeOptions = useCallback(() => {
      setIsOpen(false);
      setFocusedIndex(-1);
    }, []);

    // A free solo field keeps whatever the user typed, so leaving the field
    // without picking an option turns the search string into the value. Typing
    // the exact label of an option still counts as picking that option.
    const closeAndCommitSearch = useCallback(() => {
      if (freeSolo) {
        const typedOption = options.find(
          (op) => op.label === search && !op.disabled,
        );
        const nextValue = typedOption ? typedOption.value : search;
        if (nextValue !== value) {
          onValueChange(nextValue);
        }
      }
      closeOptions();
    }, [freeSolo, options, search, value, onValueChange, closeOptions]);

    const openOptions = useCallback(() => {
      if (disabled) {
        return;
      }
      // Starting from the committed text lists every option, see
      // matchingOptions.
      setSearch(committedDisplay);
      // A server search still holds the query of an abandoned search; ask for
      // the unfiltered list again so it matches what the field shows.
      if (lastReportedSearch.current !== '') {
        lastReportedSearch.current = '';
        onSearchChange?.('');
      }
      setIsOpen(true);
      setFocusedIndex(
        selectedOption && !selectedOption.disabled
          ? limitOptions(options, maxVisibleOptions, value).findIndex(
              (op) => op.value === selectedOption.value,
            )
          : -1,
      );
    }, [
      disabled,
      committedDisplay,
      onSearchChange,
      selectedOption,
      options,
      maxVisibleOptions,
      value,
    ]);

    const handleChange = useCallback(
      (option: AutocompleteOption) => {
        if (option.disabled) {
          return;
        }
        setKnownSelected(option);
        onValueChange(option.value);
        closeOptions();
      },
      [onValueChange, closeOptions],
    );

    const handleClear = useCallback(() => {
      // Focus first: focusing an unfocused field opens the list from the old
      // label, and the updates below have to come after that to win.
      inputRef.current?.focus();
      setSearch('');
      setFocusedIndex(-1);
      setIsOpen(true);
      lastReportedSearch.current = '';
      onSearchChange?.('');
      onValueChange('');
    }, [onSearchChange, onValueChange]);

    const showClear = clearable && !disabled && Boolean(value);

    // Returns the first option that can be picked when walking from `start` in
    // the given direction, or -1 when the list holds no such option.
    const findEnabledIndex = useCallback(
      (start: number, step: 1 | -1) => {
        for (let i = start; i >= 0 && i < visibleOptions.length; i += step) {
          if (!visibleOptions[i].disabled) {
            return i;
          }
        }
        return -1;
      },
      [visibleOptions],
    );

    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLInputElement>) => {
        switch (event.key) {
          case 'ArrowDown':
            event.preventDefault();
            if (!isOpen) {
              openOptions();
              return;
            }
            setFocusedIndex((prev) => {
              const next = findEnabledIndex(prev + 1, 1);
              return next === -1 ? prev : next;
            });
            break;
          case 'ArrowUp':
            event.preventDefault();
            if (!isOpen) {
              openOptions();
              return;
            }
            setFocusedIndex((prev) => {
              const next =
                prev <= 0
                  ? findEnabledIndex(0, 1)
                  : findEnabledIndex(prev - 1, -1);
              return next === -1 ? prev : next;
            });
            break;
          case 'Home': {
            if (!isOpen) {
              return;
            }
            event.preventDefault();
            const first = findEnabledIndex(0, 1);
            if (first !== -1) {
              setFocusedIndex(first);
            }
            break;
          }
          case 'End': {
            if (!isOpen) {
              return;
            }
            event.preventDefault();
            const last = findEnabledIndex(visibleOptions.length - 1, -1);
            if (last !== -1) {
              setFocusedIndex(last);
            }
            break;
          }
          case 'Enter':
            event.preventDefault();
            if (!isOpen) {
              openOptions();
              return;
            }
            if (focusedIndex >= 0 && focusedIndex < visibleOptions.length) {
              handleChange(visibleOptions[focusedIndex]);
            } else {
              closeAndCommitSearch();
            }
            break;
          case 'Escape':
            event.preventDefault();
            closeOptions();
            break;
          case 'Tab':
            // A closed field shows the committed value, not the search left
            // over from an abandoned search, so there is nothing to commit.
            if (isOpen) {
              closeAndCommitSearch();
            }
            break;
        }
      },
      [
        isOpen,
        focusedIndex,
        visibleOptions,
        findEnabledIndex,
        openOptions,
        closeOptions,
        closeAndCommitSearch,
        handleChange,
      ],
    );

    useClickOutside([wrapperRef, optionsRef], !isOpen, () => {
      closeAndCommitSearch();
    });

    useEffect(() => {
      if (focusedIndex < 0) {
        return;
      }
      optionRefs.current[focusedIndex]?.scrollIntoView?.({ block: 'nearest' });
    }, [focusedIndex]);

    return (
      <div className="relative flex w-full" ref={wrapperRef}>
        {/* A truncated list is announced by its visible note instead. */}
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {isOpen &&
            !isTruncated &&
            (search || matchingOptions.length === 0) && (
              <FormattedMessage
                id="autocomplete.results_count"
                defaultMessage="{count, plural, =0 {No results found} one {One result found} other {{count} results found}}"
                values={{ count: matchingOptions.length }}
              />
            )}
        </div>
        <Input
          {...props}
          ref={setInputRef}
          id={id}
          type="text"
          label={label ?? ''}
          placeholder={placeholder}
          helperText={helperText}
          helperTextReserveSpace={helperTextReserveSpace}
          error={error}
          disabled={disabled}
          className={className}
          value={displayValue}
          autoComplete="off"
          startAdornment={startAdornment}
          endAdornment={
            showClear ? (
              <IconButton
                variant="ghost"
                size="sm"
                // The adornment slot ignores the pointer, the button must not.
                className="pointer-events-auto"
                icon={<IconXmark aria-hidden="true" />}
                aria-label={intl.formatMessage({
                  id: 'autocomplete.clear',
                  defaultMessage: 'Clear selection',
                })}
                // Keeps focus in the field when clicked.
                onMouseDown={(event) => event.preventDefault()}
                onClick={handleClear}
              />
            ) : (
              (endAdornment ?? (
                <IconChevronDown
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none size-4 min-w-4 transition-transform',
                    isOpen && 'rotate-180',
                  )}
                />
              ))
            )
          }
          onChange={(event) => {
            setSearch(event.target.value);
            setFocusedIndex(-1);
            lastReportedSearch.current = event.target.value;
            onSearchChange?.(event.target.value);
            if (!isOpen) {
              setIsOpen(true);
            }
          }}
          onFocus={() => {
            openOptions();
            inputRef.current?.select();
          }}
          // The field keeps focus after a pick, so focusing it again is not
          // the only way back into the list.
          onClick={(event) => {
            props.onClick?.(event);
            if (!isOpen) {
              openOptions();
            }
          }}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={`${id}-listbox`}
          aria-expanded={isOpen}
          aria-activedescendant={
            focusedIndex >= 0 && visibleOptions[focusedIndex]
              ? `${id}-option-${focusedIndex}`
              : undefined
          }
        />
        {isOpen && (
          // The popup holds the empty-result message next to the listbox,
          // since a listbox may only contain options. The live region above
          // announces it.
          <div
            ref={optionsRef}
            className={cn(
              'absolute z-50 flex w-full flex-col overflow-x-hidden overflow-y-auto overscroll-contain rounded-md border border-background-300 bg-background-100 p-2 shadow-lg',
              placeAbove ? 'bottom-full' : 'top-full',
            )}
            style={{
              height: optionsContainerHeight,
              maxHeight: maxListHeight ?? heightCap,
            }}
          >
            {matchingOptions.length === 0 && (
              <span className="text-sm text-text-600 italic">
                <FormattedMessage
                  id="autocomplete.no_results"
                  defaultMessage="No results found"
                />
              </span>
            )}
            {isTruncated && (
              // Above the options, so it is seen without scrolling the list.
              <p
                role="status"
                className="px-2 pb-1 text-sm text-text-600 italic"
              >
                <FormattedMessage
                  id="autocomplete.truncated_results"
                  defaultMessage="Showing {count} of {total} matches, refine your search to find more."
                  values={{
                    count: visibleOptions.length,
                    total: matchingOptions.length,
                  }}
                />
              </p>
            )}
            <div
              id={`${id}-listbox`}
              role="listbox"
              aria-label={label || placeholder}
              className="flex flex-col"
            >
              {visibleOptions.map((op, index) => {
                const isSelected = op.value === value;
                const isFocused = index === focusedIndex;

                return (
                  <div
                    key={op.value}
                    id={`${id}-option-${index}`}
                    ref={(el) => {
                      optionRefs.current[index] = el;
                    }}
                    role="option"
                    aria-selected={isSelected}
                    // The set is every match, also those cut off the list.
                    aria-setsize={matchingOptions.length}
                    aria-posinset={index + 1}
                    aria-disabled={op.disabled || undefined}
                    // Keeps focus in the search field when picking an option.
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleChange(op)}
                    className={cn(
                      'flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-text-900 hover:bg-primary-300',
                      isSelected && 'bg-primary-500 text-contrast-primary',
                      isFocused && 'ring-2 ring-primary-600 ring-inset',
                      op.disabled &&
                        'cursor-default text-text-700 hover:bg-transparent',
                    )}
                  >
                    <div className="flex min-w-0 flex-col leading-5">
                      <span className="truncate">{op.label}</span>
                      {op.description && (
                        <span
                          className={cn(
                            'truncate text-sm leading-4 text-text-800',
                            isSelected && 'text-contrast-primary opacity-80',
                            op.disabled && 'text-text-700',
                          )}
                        >
                          {op.description}
                        </span>
                      )}
                    </div>
                    {op.endContent}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  },
);
Autocomplete.displayName = 'Autocomplete';

export { Autocomplete };
