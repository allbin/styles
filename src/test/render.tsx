import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import { locales } from '@/locales/locale-config';

const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  // Same setup as App.tsx; messages without a translation fall back to their
  // defaultMessage, so the missing-translation warnings are not interesting.
  <IntlProvider
    locale="sv"
    defaultLocale="sv"
    messages={locales.sv}
    onError={() => {}}
  >
    {children}
  </IntlProvider>
);

/** Renders inside the app's providers and returns a user-event instance. */
export const renderWithProviders = (
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) => ({
  user: userEvent.setup(),
  ...render(ui, { wrapper: Providers, ...options }),
});
