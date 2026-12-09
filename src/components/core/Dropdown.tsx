import React, {
  useCallback,
  useState,
  useMemo,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import {
  IconCheck,
  IconCheckboxChecked,
  IconCheckboxEmpty,
  IconChevronDown,
  IconXmark,
} from '@/icons';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/helpers/classnames';
import { Slot } from '@radix-ui/react-slot';
import { Tooltip } from 'react-tooltip';
import useClickOutside from '@/hooks/useClickOutside';
import useListPlacement from '@/hooks/useListPlacement';
import { FormattedMessage, useIntl } from 'react-intl';
import Button from './Button';
import IconButton from './IconButton';

// The placement logic needs the cap as a number of pixels; other CSS units are
// left for the stylesheet to apply.
const parsePxHeight = (value?: string): number | undefined => {
  const match = value?.match(/^(\d+(?:\.\d+)?)px$/);
  return match ? parseFloat(match[1]) : undefined;
};

/** Turns the `value` prop into the list of options the field displays. */
const selectionFromValue = (
  value: OptionsType | OptionsType[] | null | undefined,
  multiSelect: boolean,
): OptionsType[] => {
  if (!value) {
    return [];
  }
  if (multiSelect && Array.isArray(value)) {
    return value;
  }
  if (!multiSelect && !Array.isArray(value)) {
    return [value];
  }
  return [];
};

const dropdownVariants = cva(
  [
    'flex',
    'relative',
    'font-medium',
    'items-center',
    'justify-between',
    'py-1',
    'px-2',
    'w-full',
    'border',
    'transition-colors',
    'rounded-md',
    'active:opacity-80',
    'focus:outline-hidden',
    'focus-visible:outline-hidden',
    'focus-visible:ring-2',
    'focus-visible:ring-inset',
    'focus-visible:ring-primary-600',
    'cursor-pointer',
  ],
  {
    variants: {
      variant: {
        default: [
          'border-background-400',
          'bg-background-50 hover:bg-background-200',
        ],
        outline: '',
      },
      disabled: {
        true: '',
        false: '',
      },
      error: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'default',
        disabled: true,
        className: [
          'border-gray-400',
          'text-gray-400',
          'active:opacity-100',
          'disabled:pointer-events-none',
          'hover:bg-transparent',
          'cursor-default',
        ],
      },
      {
        variant: 'default',
        error: true,
        className: [
          'text-red-700',
          'ring-1',
          'ring-red-600',
          'hover:ring-red-800',
          'focus:outline-red-600',
        ],
      },
    ],
    defaultVariants: {
      variant: 'default',
    },
  },
);

const COLORS = {
  default: 'text-primary-500 hover:text-primary-800',
  red: 'text-red-500 hover:text-red-900',
  green: 'text-green-500 hover:text-green-800',
};

interface OptionsBaseProps {
  color?: 'red' | 'green' | 'default';
}

export interface OptionsType extends OptionsBaseProps {
  id: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
  category?: never;
  value?: string;
  // Shown before the label, in the list and in a single-select field.
  icon?: React.ReactNode;
}

interface CategoryOptionType extends OptionsBaseProps {
  id?: never;
  label?: never;
  category: string;
  disabled?: never;
  description?: never;
  icon?: never;
}

export type OptionsProps = OptionsType | CategoryOptionType;

export interface BaseProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof dropdownVariants> {
  asChild?: boolean;
  id: string;
  placeholder?: string;
  disabled?: boolean;
  label?: string;
  helperText?: string;
  error?: boolean;
  errorMessage?: string;
  // Where errorMessage shows: in a tooltip on the field, or as text below it
  // that is linked to the field and announced when it appears.
  errorDisplay?: 'tooltip' | 'inline';
  optionsContainerMaxHeight?: string;
  dropDownWidth?: string;
  options: OptionsProps[];
  containerRef?: React.RefObject<HTMLElement | null>;
  preventReselect?: boolean;
}

interface SingleSelectProps extends BaseProps {
  multiSelect?: false;
  clearable?: false;
  value?: OptionsType;
  onValueChange: (value: OptionsType) => void;
}

interface ClearableSingleSelectProps extends BaseProps {
  multiSelect?: false;
  // Picking the selected option again, or the clear button in the field,
  // empties the selection. Takes precedence over preventReselect.
  clearable: true;
  value?: OptionsType | null;
  // Gets `null`, never `undefined`, when the selection is cleared: a defined
  // "no value" a form can store as is (see HALLKOLL-PWA-5). Only the clearable
  // dropdown can emit it, so the other callbacks stay non-nullable.
  onValueChange: (value: OptionsType | null) => void;
}

interface MultiSelectProps extends BaseProps {
  multiSelect: true;
  // The multi-select list has its own "Clear selection" button.
  clearable?: never;
  value?: OptionsType[];
  onValueChange: (value: OptionsType[]) => void;
}

type DropdownProps =
  SingleSelectProps | ClearableSingleSelectProps | MultiSelectProps;

export interface DropdownHandle {
  /** Moves focus to the field. */
  focus: () => void;
  /**
   * Opens the options list and moves focus to the selected option, or to the
   * first option that can be picked when nothing is selected.
   */
  open: () => void;
}

const Dropdown = React.forwardRef<DropdownHandle, DropdownProps>(
  (
    {
      className,
      variant,
      id,
      placeholder,
      options,
      onValueChange,
      value,
      label,
      errorMessage,
      error = false,
      errorDisplay = 'tooltip',
      helperText,
      optionsContainerMaxHeight,
      dropDownWidth,
      disabled = false,
      asChild = false,
      multiSelect = false,
      containerRef,
      preventReselect = false,
      clearable = false,
      'aria-describedby': externalDescribedBy,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'div';
    const intl = useIntl();

    const dropdownRef = useRef<HTMLDivElement>(null);
    const fieldRef = useRef<HTMLDivElement>(null);
    const optionsRef = useRef<HTMLDivElement>(null);
    // Indexed like `selectableOptions`, so category headings take no slot.
    const optionRefs = useRef<(HTMLDivElement | null)[]>([]);
    // Set when the list is opened from the keyboard, so focus follows it in.
    const focusOptionOnOpen = useRef(false);

    const [isOpen, setIsOpen] = useState(false);
    const [selectedValues, setSelectedValues] = useState<OptionsType[]>(() =>
      selectionFromValue(value, multiSelect),
    );
    const [prevValue, setPrevValue] = useState(value);
    const [prevMultiSelect, setPrevMultiSelect] = useState(multiSelect);

    // Picks up a new `value` during render, so the first paint already shows
    // the selection; an effect would paint the placeholder first. Without a
    // `value` the dropdown keeps its own selection.
    if (value !== prevValue || multiSelect !== prevMultiSelect) {
      setPrevValue(value);
      setPrevMultiSelect(multiSelect);
      setSelectedValues(selectionFromValue(value, multiSelect));
    }

    const selectedIds = useMemo(
      () => selectedValues.map((v) => v.id),
      [selectedValues],
    );

    const tooltipId = `${id}-tooltip`;
    const errorId = `${id}-error`;
    const hasError = error && !!errorMessage;
    const errorTooltip =
      hasError && errorDisplay === 'tooltip' ? errorMessage : undefined;
    const showInlineError = hasError && errorDisplay === 'inline';
    const describedBy =
      [showInlineError && errorId, externalDescribedBy]
        .filter(Boolean)
        .join(' ') || undefined;

    const { placeAbove, maxListHeight } = useListPlacement({
      isOpen,
      anchorRef: dropdownRef,
      listRef: optionsRef,
      containerRef,
      maxHeight: parsePxHeight(optionsContainerMaxHeight),
    });

    const selectableOptions = useMemo(
      () => options.filter((opt): opt is OptionsType => !opt.category),
      [options],
    );

    // Returns the first option that can be picked when walking from `start` in
    // the given direction, or -1 when there is no such option.
    const findEnabledIndex = useCallback(
      (start: number, step: 1 | -1) => {
        for (let i = start; i >= 0 && i < selectableOptions.length; i += step) {
          if (!selectableOptions[i].disabled) {
            return i;
          }
        }
        return -1;
      },
      [selectableOptions],
    );

    const focusOption = useCallback((index: number) => {
      if (index > -1) {
        optionRefs.current[index]?.focus();
      }
    }, []);

    // The selected option, or the first one that can be picked.
    const focusInitialOption = useCallback(() => {
      const selectedIndex = selectedValues.length
        ? selectableOptions.findIndex((op) => op.id === selectedValues[0].id)
        : -1;
      focusOption(selectedIndex > -1 ? selectedIndex : findEnabledIndex(0, 1));
    }, [selectedValues, selectableOptions, findEnabledIndex, focusOption]);

    // Focus goes back to the field only when it was inside the dropdown, so
    // tabbing or clicking elsewhere does not pull it back.
    const closeDropdown = useCallback(
      ({ restoreFocus = true }: { restoreFocus?: boolean } = {}) => {
        const focusWasInside =
          dropdownRef.current?.contains(document.activeElement) ?? false;
        setIsOpen(false);
        if (restoreFocus && focusWasInside) {
          fieldRef.current?.focus();
        }
      },
      [],
    );

    const openDropdown = useCallback(
      (moveFocusToOption = false) => {
        if (disabled) {
          return;
        }
        if (isOpen) {
          if (moveFocusToOption) {
            focusInitialOption();
          }
          return;
        }
        focusOptionOnOpen.current = moveFocusToOption;
        setIsOpen(true);
      },
      [disabled, isOpen, focusInitialOption],
    );

    // The options only exist once the open list has rendered.
    useLayoutEffect(() => {
      if (!isOpen || !focusOptionOnOpen.current) {
        return;
      }
      focusOptionOnOpen.current = false;
      focusInitialOption();
    }, [isOpen, focusInitialOption]);

    const handleChange = useCallback(
      (option: OptionsType) => {
        if (option.disabled) {
          return;
        }
        const isSelected = selectedIds.includes(option.id);

        if (multiSelect) {
          const newSelectedValues = isSelected
            ? selectedValues.filter((v) => v.id !== option.id)
            : [...selectedValues, option];
          setSelectedValues(newSelectedValues);
          // Type assertion is safe here because we know multiSelect is true
          (onValueChange as (value: OptionsType[]) => void)(newSelectedValues);
          return;
        }

        if (clearable && isSelected) {
          // Cleared to null, never undefined: consumers that read `value.id`
          // crashed on undefined (HALLKOLL-PWA-5).
          setSelectedValues([]);
          (onValueChange as (value: OptionsType | null) => void)(null);
        } else if (!(preventReselect && isSelected)) {
          // Without clearable, single-select does not toggle off, since the
          // callback does not take a cleared value. preventReselect skips the
          // callback instead.
          setSelectedValues([option]);
          // Type assertion is safe here because we know multiSelect is false
          (onValueChange as (value: OptionsType) => void)(option);
        }
        closeDropdown();
      },
      [
        selectedIds,
        selectedValues,
        multiSelect,
        closeDropdown,
        onValueChange,
        preventReselect,
        clearable,
      ],
    );

    const showClear =
      clearable && !multiSelect && !disabled && selectedValues.length > 0;

    const handleClear = useCallback(() => {
      setSelectedValues([]);
      setIsOpen(false);
      fieldRef.current?.focus();
      (onValueChange as (value: OptionsType | null) => void)(null);
    }, [onValueChange]);

    useClickOutside([dropdownRef, optionsRef], !isOpen, () =>
      closeDropdown({ restoreFocus: false }),
    );

    // Handle focus leaving the dropdown component
    const handleBlur = useCallback(
      (event: React.FocusEvent) => {
        const relatedTarget = event.relatedTarget as Node | null;
        if (
          isOpen &&
          relatedTarget &&
          !event.currentTarget.contains(relatedTarget)
        ) {
          closeDropdown({ restoreFocus: false });
        }
      },
      [isOpen, closeDropdown],
    );

    const handleClickOpenClose = useCallback(() => {
      if (disabled) {
        return;
      }
      if (isOpen) {
        closeDropdown();
        return;
      }
      openDropdown();
    }, [disabled, isOpen, openDropdown, closeDropdown]);

    useImperativeHandle(
      ref,
      () => ({
        focus: () => fieldRef.current?.focus(),
        open: () => {
          fieldRef.current?.focus();
          openDropdown(true);
        },
      }),
      [openDropdown],
    );

    const handleKeyDownOpenClose = useCallback(
      (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (disabled) {
          return;
        }
        if (event.code === 'Escape') {
          if (isOpen) {
            event.preventDefault();
            closeDropdown();
          }
          return;
        }

        const isArrow = event.code === 'ArrowDown' || event.code === 'ArrowUp';
        const isToggle = event.code === 'Enter' || event.code === 'Space';
        if (!isArrow && !isToggle) {
          return;
        }
        event.preventDefault();

        if (!isOpen) {
          openDropdown(true);
        } else if (isToggle) {
          closeDropdown();
        } else if (event.code === 'ArrowDown') {
          focusInitialOption();
        } else {
          focusOption(findEnabledIndex(selectableOptions.length - 1, -1));
        }
      },
      [
        disabled,
        isOpen,
        openDropdown,
        closeDropdown,
        focusInitialOption,
        focusOption,
        findEnabledIndex,
        selectableOptions,
      ],
    );

    const handleKeyDownOptions = useCallback(
      (
        event: React.KeyboardEvent<HTMLDivElement>,
        option: OptionsType,
        index: number,
      ) => {
        switch (event.code) {
          case 'Space':
          case 'Enter':
            event.preventDefault();
            handleChange(option);
            break;
          case 'ArrowDown':
            event.preventDefault();
            focusOption(findEnabledIndex(index + 1, 1));
            break;
          case 'ArrowUp':
            event.preventDefault();
            focusOption(findEnabledIndex(index - 1, -1));
            break;
          case 'Home':
            event.preventDefault();
            focusOption(findEnabledIndex(0, 1));
            break;
          case 'End':
            event.preventDefault();
            focusOption(findEnabledIndex(selectableOptions.length - 1, -1));
            break;
          case 'Escape':
            event.preventDefault();
            closeDropdown();
            break;
        }
      },
      [
        handleChange,
        focusOption,
        findEnabledIndex,
        selectableOptions,
        closeDropdown,
      ],
    );

    const renderSelectedValue = (): React.ReactNode => {
      if (selectedValues.length === 0) {
        return (
          <span className="truncate pr-1 font-light text-text-700 italic">
            {/* pr-1 to prevent text from being cut off */}
            {placeholder}
          </span>
        );
      }

      if (multiSelect) {
        // Labels can be elements, so they are listed as nodes, not joined.
        return selectedValues.map((v, i) => (
          <React.Fragment key={v.id}>
            {i > 0 && ', '}
            {v.label}
          </React.Fragment>
        ));
      }

      const [selected] = selectedValues;
      return (
        <>
          {selected.icon && (
            <span
              className="mr-2 flex size-5 min-w-5 items-center justify-center"
              aria-hidden="true"
            >
              {selected.icon}
            </span>
          )}
          <span className="truncate">{selected.label}</span>
        </>
      );
    };

    let selectableIndex = -1;

    return (
      <div
        className="relative flex w-full"
        // Inline, since Tailwind can't generate a class built at runtime.
        style={dropDownWidth ? { width: dropDownWidth } : undefined}
        ref={dropdownRef}
        onBlur={handleBlur}
      >
        {errorTooltip && (
          <Tooltip id={tooltipId} delayShow={300} delayHide={1} opacity={1} />
        )}
        {label && (
          <label
            id={`${id}-label`}
            className="absolute bottom-full left-0 block pb-1 text-base leading-4 font-medium text-text-900"
          >
            {label}
          </label>
        )}
        <Comp
          id={id}
          data-tooltip-id={errorTooltip ? tooltipId : undefined}
          data-tooltip-content={errorTooltip}
          data-tooltip-variant={errorTooltip ? 'error' : undefined}
          className={cn(
            dropdownVariants({ variant, disabled, error }),
            className,
          )}
          ref={fieldRef}
          role="combobox"
          onClick={handleClickOpenClose}
          onKeyDown={handleKeyDownOpenClose}
          tabIndex={disabled ? -1 : 0}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls={`${id}-listbox`}
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-label={label ? undefined : placeholder}
          aria-invalid={error || undefined}
          aria-describedby={describedBy}
          aria-disabled={disabled || undefined}
          {...props}
        >
          {multiSelect ? (
            <span className="min-h-5 truncate">{renderSelectedValue()}</span>
          ) : (
            <span className="flex min-h-5 min-w-0 items-center">
              {renderSelectedValue()}
            </span>
          )}
          {showClear ? (
            // Holds the room the clear button covers, which sits outside the
            // field since a combobox may not contain another control.
            <span className="size-6 min-w-6" aria-hidden="true" />
          ) : (
            <IconChevronDown
              className={cn(
                'size-4 min-w-4 transition-transform',
                isOpen && 'rotate-180',
              )}
              aria-hidden="true"
            />
          )}
        </Comp>
        {showClear && (
          <IconButton
            variant="ghost"
            size="sm"
            className="absolute top-1/2 right-1 -translate-y-1/2"
            icon={<IconXmark aria-hidden="true" />}
            aria-label={intl.formatMessage({
              id: 'dropdown.clear',
              defaultMessage: 'Clear selection',
            })}
            // Keeps focus on the field when clicked.
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleClear}
          />
        )}
        {showInlineError ? (
          <p
            id={errorId}
            role="alert"
            className="absolute top-full ml-[7px] text-base leading-4 text-red-700"
          >
            {errorMessage}
          </p>
        ) : (
          helperText && (
            <span
              className={cn(
                'absolute top-full ml-[7px] text-base leading-4 text-text-700',
              )}
            >
              {helperText}
            </span>
          )
        )}
        {isOpen && (
          // The popup holds the controls and messages that are not options,
          // since a listbox may only contain options.
          <div
            ref={optionsRef}
            className={cn(
              'absolute z-50 flex w-full flex-col overflow-x-hidden overflow-y-auto overscroll-contain rounded-md border border-background-300 bg-background-100 p-2 shadow-lg',
              placeAbove ? 'bottom-full' : 'top-full',
            )}
            style={{ maxHeight: maxListHeight ?? optionsContainerMaxHeight }}
          >
            {multiSelect && (
              <div className="mb-1 flex items-center justify-between border-b border-background-300 pb-1">
                <span className="text-sm text-text-900">
                  <FormattedMessage
                    id="dropdown.selected_count"
                    defaultMessage="{count} selected"
                    values={{ count: selectedIds.length }}
                  />
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedValues([]);
                    (onValueChange as (value: OptionsType[]) => void)([]);
                  }}
                  className="text-sm"
                >
                  <FormattedMessage
                    id="dropdown.clear"
                    defaultMessage="Clear selection"
                  />
                </Button>
              </div>
            )}
            {options.length === 0 && (
              <span className="text-sm text-text-700 italic">
                <FormattedMessage
                  id="dropdown.no_options"
                  defaultMessage="No options available"
                />
              </span>
            )}
            <div
              id={`${id}-listbox`}
              role="listbox"
              aria-multiselectable={multiSelect}
              aria-labelledby={label ? `${id}-label` : undefined}
              aria-label={label ? undefined : placeholder}
              className="flex flex-col"
            >
              {options.map((item) => {
                if (item.category) {
                  return (
                    <div
                      key={item.category}
                      role="presentation"
                      className={cn(
                        'mt-2 flex items-center rounded-md py-1.5 pr-2 pl-1 text-sm leading-5 font-semibold text-text-900',
                        item.color === 'red' && COLORS.red,
                        item.color === 'green' && COLORS.green,
                      )}
                    >
                      {item.category}:
                    </div>
                  );
                }

                const op = item as OptionsType;
                selectableIndex += 1;
                const index = selectableIndex;
                const isSelected = selectedIds.includes(op.id);

                let icon = null;
                if (multiSelect) {
                  icon = isSelected ? (
                    <IconCheckboxChecked
                      className="mr-2 size-5 min-w-5"
                      aria-hidden="true"
                    />
                  ) : (
                    <IconCheckboxEmpty
                      className="mr-2 size-5 min-w-5"
                      aria-hidden="true"
                    />
                  );
                } else if (isSelected) {
                  icon = (
                    <IconCheck
                      className="mr-2 size-5 min-w-5"
                      aria-hidden="true"
                    />
                  );
                }

                return (
                  <div
                    ref={(el) => {
                      optionRefs.current[index] = el;
                    }}
                    onClick={() => handleChange(op)}
                    className={cn(
                      'flex cursor-pointer items-center rounded-md px-2 py-1.5 text-text-900 hover:bg-primary-300 focus:outline-hidden',
                      'focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:outline-hidden focus-visible:ring-inset active:opacity-80',
                      isSelected && 'bg-primary-500 text-contrast-primary',
                      op.color === 'red' && COLORS.red,
                      op.color === 'green' && COLORS.green,
                      op.disabled &&
                        'cursor-not-allowed opacity-50 hover:bg-transparent active:opacity-50',
                    )}
                    // Reached with the arrow keys, so Tab leaves the list.
                    tabIndex={-1}
                    onKeyDown={(e) => handleKeyDownOptions(e, op, index)}
                    data-index={index}
                    data-type="option"
                    key={op.id}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={op.disabled || undefined}
                  >
                    {icon}
                    {op.icon && (
                      <span
                        className="mr-2 flex size-5 min-w-5 items-center justify-center"
                        aria-hidden="true"
                      >
                        {op.icon}
                      </span>
                    )}
                    <div className="flex flex-col leading-5">
                      <span>{op.label}</span>
                      {op.description && (
                        <span
                          className={cn(
                            'text-sm leading-4',
                            isSelected
                              ? 'text-contrast-primary opacity-80'
                              : 'text-text-800',
                          )}
                        >
                          {op.description}
                        </span>
                      )}
                    </div>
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

export { Dropdown };
