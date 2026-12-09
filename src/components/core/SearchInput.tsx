import * as React from 'react';
import { useIntl } from 'react-intl';
import { IconSearch, IconXmark } from '@/icons';
import IconButton from './IconButton';
import Input from './Input';

export interface SearchInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'onChange' | 'min' | 'max' | 'color'
> {
  value: string;
  onValueChange: (value: string) => void;
  /** Called after the clear button or Escape has emptied the field. */
  onClear?: () => void;
  error?: string;
  helperText?: string;
  toolTip?: string;
}

/**
 * A text field for searching, with a clear button inside its end. Escape also
 * clears it. Named "Search" for screen readers unless given an `aria-label`
 * or `aria-labelledby`.
 */
const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    { value, onValueChange, onClear, placeholder, onKeyDown, ...props },
    ref,
  ) => {
    const intl = useIntl();
    const inputRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    const clear = () => {
      onValueChange('');
      onClear?.();
      // The clear button goes away with the text; without this, focus would
      // fall back to the page.
      inputRef.current?.focus();
    };

    const named = props['aria-label'] || props['aria-labelledby'];

    return (
      <Input
        {...props}
        ref={inputRef}
        type="text"
        role="searchbox"
        enterKeyHint="search"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            // Keeps an enclosing dialog or popover open.
            e.stopPropagation();
            clear();
          }
          onKeyDown?.(e);
        }}
        placeholder={
          placeholder ??
          intl.formatMessage({
            id: 'search_input.placeholder',
            defaultMessage: 'Search...',
          })
        }
        aria-label={
          named
            ? props['aria-label']
            : intl.formatMessage({
                id: 'search_input.label',
                defaultMessage: 'Search',
              })
        }
        startAdornment={<IconSearch className="size-4" aria-hidden="true" />}
        endAdornment={
          value ? (
            <IconButton
              variant="ghost"
              size="sm"
              round
              disabled={props.disabled}
              aria-label={intl.formatMessage({
                id: 'search_input.clear',
                defaultMessage: 'Clear search',
              })}
              icon={<IconXmark aria-hidden="true" />}
              onClick={clear}
              // Pulls the button's padding into the field's end inset.
              className="-mr-1.5"
            />
          ) : undefined
        }
      />
    );
  },
);

SearchInput.displayName = 'SearchInput';
export default SearchInput;
