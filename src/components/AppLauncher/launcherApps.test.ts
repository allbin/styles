import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  fetchLauncherApps,
  getLauncherIconUrl,
  toLauncherItems,
  type LauncherApp,
} from './launcherApps';

const app = (
  overrides: Partial<LauncherApp> & { name: string },
): LauncherApp => ({
  id: overrides.name.toLowerCase(),
  description: '',
  access: true,
  home_uri: `https://${overrides.name.toLowerCase()}.example.com/`,
  ...overrides,
});

const authApiUrl = 'https://auth.example.com/';

describe('toLauncherItems', () => {
  it('sorts by name, ignoring case and with å, ä and ö last', () => {
    const items = toLauncherItems(
      [app({ name: 'Örnen' }), app({ name: 'beta' }), app({ name: 'Alfa' })],
      { authApiUrl, location: 'https://elsewhere.example.com/' },
    );
    expect(items.map((item) => item.name)).toEqual(['Alfa', 'beta', 'Örnen']);
  });

  it('marks the application given as the current one', () => {
    const items = toLauncherItems(
      [app({ name: 'Alfa' }), app({ name: 'Beta' })],
      {
        authApiUrl,
        currentApplicationId: 'beta',
        location: 'https://alfa.example.com/',
      },
    );
    expect(items.map((item) => item.current)).toEqual([false, true]);
  });

  it('finds the current application from the address, longest home page first', () => {
    const items = toLauncherItems(
      [
        app({ name: 'Alfa', home_uri: 'http://localhost:3000' }),
        app({ name: 'Beta', home_uri: 'http://localhost:3000/beta/' }),
        app({ name: 'Gamma', home_uri: 'http://localhost:30001/' }),
      ],
      { authApiUrl, location: 'http://localhost:3000/beta/list?page=2' },
    );
    expect(
      items.filter((item) => item.current).map((item) => item.name),
    ).toEqual(['Beta']);
  });

  it('shows an application without access as locked, with no link', () => {
    const [item] = toLauncherItems([app({ name: 'Alfa', access: false })], {
      authApiUrl,
      location: '',
    });
    expect(item).toMatchObject({ locked: true, href: undefined });
  });

  it('leaves locked applications out when asked to', () => {
    const items = toLauncherItems(
      [app({ name: 'Alfa', access: false }), app({ name: 'Beta' })],
      { authApiUrl, hideLocked: true, location: '' },
    );
    expect(items.map((item) => item.name)).toEqual(['Beta']);
  });

  it('leaves out an application with no home page, unless it is the current one', () => {
    const apps = [
      app({ name: 'Alfa', home_uri: undefined }),
      app({ name: 'Beta', home_uri: undefined }),
    ];
    const items = toLauncherItems(apps, {
      authApiUrl,
      currentApplicationId: 'beta',
      location: '',
    });
    expect(items.map((item) => item.name)).toEqual(['Beta']);
  });

  it('leaves out an application whose home page is empty', () => {
    const items = toLauncherItems(
      [
        app({ name: 'Alfa', home_uri: '' }),
        app({ name: 'Beta', home_uri: null as unknown as undefined }),
        app({ name: 'Gamma' }),
      ],
      { authApiUrl, location: '' },
    );
    expect(items.map((item) => item.name)).toEqual(['Gamma']);
  });

  it('never locks the current application', () => {
    const [item] = toLauncherItems([app({ name: 'Alfa', access: false })], {
      authApiUrl,
      currentApplicationId: 'alfa',
    });
    expect(item).toMatchObject({ current: true, locked: false });
  });
});

describe('getLauncherIconUrl', () => {
  it('points at the icon route with the upload time as version', () => {
    expect(
      getLauncherIconUrl(authApiUrl, {
        id: 'abc',
        icon_updated_at: '2026-12-01T10:00:00+01:00',
      }),
    ).toBe(
      'https://auth.example.com/applications/abc/icon?v=2026-12-01T10%3A00%3A00%2B01%3A00',
    );
  });

  it('is undefined for an application without an icon', () => {
    expect(getLauncherIconUrl(authApiUrl, { id: 'abc' })).toBeUndefined();
  });
});

describe('fetchLauncherApps', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const stubFetch = (response: Partial<Response>) => {
    const fetchMock = vi.fn().mockResolvedValue(response);
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  };

  it('asks auth-api with the session cookie', async () => {
    const fetchMock = stubFetch({
      ok: true,
      json: async () => [{ id: 'a', name: 'Alfa', access: true }],
    });

    const apps = await fetchLauncherApps(authApiUrl);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://auth.example.com/applications',
      expect.objectContaining({ credentials: 'include' }),
    );
    expect(apps).toEqual([
      { id: 'a', name: 'Alfa', access: true, description: '' },
    ]);
  });

  it('drops entries that are not applications', async () => {
    stubFetch({
      ok: true,
      json: async () => [
        null,
        { id: 'a' },
        { id: 'b', name: 'B', access: false },
      ],
    });
    expect((await fetchLauncherApps(authApiUrl)).map((a) => a.id)).toEqual([
      'b',
    ]);
  });

  it('fails when the session is not valid', async () => {
    stubFetch({ ok: false, status: 401 });
    await expect(fetchLauncherApps(authApiUrl)).rejects.toThrow('401');
  });
});
