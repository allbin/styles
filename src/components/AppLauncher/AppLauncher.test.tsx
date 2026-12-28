import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import AppLauncher from './AppLauncher';
import AppLauncherView from './AppLauncherView';
import type { LauncherApp, LauncherItem } from './launcherApps';
import { resetLauncherApps } from './useLauncherApps';

const item = (
  overrides: Partial<LauncherItem> & { name: string },
): LauncherItem => ({
  id: overrides.name,
  description: '',
  href: `https://${overrides.name.toLowerCase()}.example.com/`,
  current: false,
  locked: false,
  ...overrides,
});

describe('AppLauncherView', () => {
  it('opens a list of links to the applications', async () => {
    const { user } = renderWithProviders(
      <AppLauncherView
        status="ready"
        items={[item({ name: 'Alfa' }), item({ name: 'Beta', current: true })]}
      />,
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Appar' }));

    expect(screen.getByRole('link', { name: 'Alfa' })).toHaveAttribute(
      'href',
      'https://alfa.example.com/',
    );
    expect(screen.getByRole('link', { name: 'Beta' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('shows a locked application without a link', () => {
    renderWithProviders(
      <AppLauncherView
        defaultOpen
        status="ready"
        items={[
          item({ name: 'Alfa' }),
          item({ name: 'Beta', locked: true, href: undefined }),
        ]}
      />,
    );

    expect(
      screen.queryByRole('link', { name: /Beta/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Beta')).toHaveTextContent('Beta, Ingen åtkomst');
  });

  it('shows the first letter for an application without an icon', () => {
    renderWithProviders(
      <AppLauncherView
        defaultOpen
        status="ready"
        items={[
          item({ name: 'alfa' }),
          item({ name: 'Beta', iconUrl: '/beta.png' }),
        ]}
      />,
    );

    expect(screen.getByRole('link', { name: 'alfa' })).toHaveTextContent('a');
    expect(
      screen.getByRole('link', { name: 'Beta' }).querySelector('img'),
    ).toHaveAttribute('src', '/beta.png');
  });

  it('shows the description under the name', () => {
    renderWithProviders(
      <AppLauncherView
        defaultOpen
        status="ready"
        items={[
          item({ name: 'Alfa', description: 'Biljetter och kort' }),
          item({ name: 'Beta' }),
        ]}
      />,
    );

    expect(
      screen.getByRole('link', { name: /^Alfa\s*Biljetter och kort$/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Beta' })).toBeInTheDocument();
  });

  it('marks the current application as where the user is', () => {
    renderWithProviders(
      <AppLauncherView
        defaultOpen
        status="ready"
        items={[item({ name: 'Alfa' }), item({ name: 'Beta', current: true })]}
      />,
    );

    expect(screen.getByText('Du är här')).toBeInTheDocument();
    // Not part of the link's name: aria-current says it.
    expect(screen.getByRole('link', { name: 'Beta' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('is an IconButton that takes its look props', () => {
    renderWithProviders(
      <AppLauncherView
        status="ready"
        items={[item({ name: 'Alfa' })]}
        variant="filled"
        className="ml-2"
      />,
    );

    const button = screen.getByRole('button', { name: 'Appar' });
    expect(button).toHaveClass('bg-primary-500', 'aspect-square', 'ml-2');
  });

  it('moves between the links with the arrow keys', async () => {
    const { user } = renderWithProviders(
      <AppLauncherView
        defaultOpen
        status="ready"
        items={[
          item({ name: 'A' }),
          item({ name: 'B', locked: true, href: undefined }),
          item({ name: 'C' }),
          item({ name: 'D' }),
        ]}
      />,
    );

    screen.getByRole('link', { name: 'A' }).focus();
    // The locked application is not a link, so it is skipped.
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('link', { name: 'C' })).toHaveFocus();
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('link', { name: 'D' })).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('link', { name: 'C' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('link', { name: 'A' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('link', { name: 'D' })).toHaveFocus();
  });

  it('renders nothing when there is only the current application', () => {
    const { container } = renderWithProviders(
      <AppLauncherView
        status="ready"
        items={[item({ name: 'Alfa', current: true })]}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('offers a retry when the list could not be fetched', async () => {
    const onRetry = vi.fn();
    const { user } = renderWithProviders(
      <AppLauncherView
        defaultOpen
        status="error"
        items={[]}
        onRetry={onRetry}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Apparna kunde inte hämtas.',
    );
    await user.click(screen.getByRole('button', { name: 'Försök igen' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe('AppLauncher', () => {
  const apps: LauncherApp[] = [
    {
      id: 'b',
      name: 'Beta',
      description: '',
      access: true,
      home_uri: 'https://beta.example.com/',
    },
    {
      id: 'a',
      name: 'Alfa',
      description: '',
      access: true,
      home_uri: 'https://alfa.example.com/',
    },
    { id: 'c', name: 'Gamma', description: '', access: false },
  ];

  beforeEach(() => {
    resetLauncherApps();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('lists the applications from auth-api, sorted, with the current one marked', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => apps });
    vi.stubGlobal('fetch', fetchMock);

    const { user } = renderWithProviders(
      <AppLauncher
        authApiUrl="https://auth.example.com"
        currentApplicationId="b"
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Appar' }));

    const links = await screen.findAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://alfa.example.com/',
      'https://beta.example.com/',
    ]);
    expect(links[1]).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Gamma')).toHaveTextContent('Ingen åtkomst');
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('fetches once for several launchers on a page', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => apps });
    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(
      <>
        <AppLauncher authApiUrl="https://auth.example.com" />
        <AppLauncher authApiUrl="https://auth.example.com" />
      </>,
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('fetches again for every launcher after a reset', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => apps })
      .mockResolvedValue({
        ok: true,
        json: async () => [
          {
            ...apps[0],
            id: 'd',
            name: 'Delta',
            home_uri: 'https://delta.example.com/',
          },
          apps[1],
        ],
      });
    vi.stubGlobal('fetch', fetchMock);

    const { user } = renderWithProviders(
      <AppLauncher authApiUrl="https://auth.example.com" />,
    );
    await user.click(screen.getByRole('button', { name: 'Appar' }));
    expect(
      await screen.findByRole('link', { name: 'Beta' }),
    ).toBeInTheDocument();

    // The application changed user without loading the page again.
    act(() => resetLauncherApps());

    expect(
      await screen.findByRole('link', { name: 'Delta' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Beta' }),
    ).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('fetches again on retry after a failure', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValue({ ok: true, json: async () => apps });
    vi.stubGlobal('fetch', fetchMock);

    const { user } = renderWithProviders(
      <AppLauncher authApiUrl="https://auth.example.com" />,
    );
    await user.click(screen.getByRole('button', { name: 'Appar' }));
    await user.click(
      await screen.findByRole('button', { name: 'Försök igen' }),
    );

    expect(
      await screen.findByRole('link', { name: 'Alfa' }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
