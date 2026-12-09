/* eslint-disable react-refresh/only-export-components */
import React, {
  Dispatch,
  PropsWithChildren,
  SetStateAction,
  createContext,
  useEffect,
  useState,
} from 'react';

export const ThemeCtx = createContext<
  [string, Dispatch<SetStateAction<string>>]
>(['', () => {}]);

/** The classes in a theme string such as 'default dark'. */
const themeClasses = (theme: string) => theme.split(/\s+/).filter(Boolean);

/**
 * Holds the active theme: one or more classes separated by spaces, such as
 * 'default' or 'default dark'. The provider puts those classes on <html>, so
 * everything follows the theme, including content portalled to <body>
 * (dialogs, dropdown lists, tooltips) and the colour-scheme rules keyed off
 * `.dark` in main.css. Read the theme from ThemeCtx to choose between themes;
 * don't also add its classes to a wrapper element.
 */
const ThemeContext: React.FC<PropsWithChildren> = ({ children }) => {
  const themeState = useState('default');
  const [theme] = themeState;

  useEffect(() => {
    const classes = themeClasses(theme);
    document.documentElement.classList.add(...classes);
    // Removes this theme's classes before the next theme's are added.
    return () => document.documentElement.classList.remove(...classes);
  }, [theme]);

  return <ThemeCtx.Provider value={themeState}>{children}</ThemeCtx.Provider>;
};

export default ThemeContext;
