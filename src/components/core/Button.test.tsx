import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { renderWithProviders } from '@/test/render';
import Button from './Button';
import { buttonVariants } from './ButtonVariants';

/** Renders `ui` at `/` in a memory router that also has a `/button` route. */
const renderInRouter = (ui: React.ReactElement) => {
  // jsdom has no scrollTo, which the router's scroll restoration calls.
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const rootRoute = createRootRoute();
  const router = createRouter({
    routeTree: rootRoute.addChildren([
      createRoute({
        getParentRoute: () => rootRoute,
        path: '/',
        component: () => ui,
      }),
      createRoute({
        getParentRoute: () => rootRoute,
        path: '/button',
        component: () => <p>Target page</p>,
      }),
    ]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });
  return { router, ...renderWithProviders(<RouterProvider router={router} />) };
};

describe('Button', () => {
  it('renders a plain button that reports clicks', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <Button onClick={onClick}>Save</Button>,
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('ignores clicks while disabled', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );

    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('shows a spinner instead of its icons and blocks clicks while loading', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <Button
        loading
        onClick={onClick}
        startIcon={<span data-testid="start-icon" />}
      >
        Save
      </Button>,
    );

    const button = screen.getByRole('button', { name: /Save/ });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status', { name: 'Laddar' })).toBeInTheDocument();
    expect(screen.queryByTestId('start-icon')).not.toBeInTheDocument();

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders a link when given an href', () => {
    renderWithProviders(
      <Button href="https://example.com" target="_blank">
        Docs
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).not.toHaveAttribute('type');
  });

  it('stays disabled while loading even when the caller passes disabled={false}', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <Button loading disabled={false} onClick={onClick}>
        Delete
      </Button>,
    );

    const button = screen.getByRole('button', { name: /Delete/ });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('aria-busy', 'true');

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("lets the caller's type and tooltip id win", () => {
    renderWithProviders(
      <Button type="submit" id="save" data-tooltip-id="shared-tooltip">
        Save
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveAttribute('data-tooltip-id', 'shared-tooltip');
  });

  it('merges its props onto the child with asChild and keeps the icons', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithProviders(
      <Button
        asChild
        id="docs-link"
        aria-describedby="hint"
        startIcon={<span data-testid="start-icon" />}
        endIcon={<span data-testid="end-icon" />}
      >
        <a href="/docs">Docs</a>
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', '/docs');
    expect(link).toHaveAttribute('id', 'docs-link');
    expect(link).toHaveAttribute('aria-describedby', 'hint');
    expect(link.className).toContain('rounded-md');
    expect(link).toContainElement(screen.getByTestId('start-icon'));
    expect(link).toContainElement(screen.getByTestId('end-icon'));
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it('keeps a slotted <button> from submitting a form, and gives an <a> no type', async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const { user } = renderWithProviders(
      <form onSubmit={onSubmit}>
        <Button asChild>
          <button>Slotted</button>
        </Button>
        <Button asChild>
          <a href="/docs">Docs</a>
        </Button>
      </form>,
    );

    const button = screen.getByRole('button', { name: 'Slotted' });
    expect(button).toHaveAttribute('type', 'button');
    await user.click(button);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Docs' })).not.toHaveAttribute(
      'type',
    );
  });

  it('passes an explicit type to a slotted element', () => {
    renderWithProviders(
      <Button asChild type="submit">
        <button>Save</button>
      </Button>,
    );

    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute(
      'type',
      'submit',
    );
  });

  it('adds rel="noopener noreferrer" to an href opening a new tab', () => {
    renderWithProviders(
      <>
        <Button href="https://example.com" target="_blank">
          External
        </Button>
        <Button href="https://example.com" target="_blank" rel="external">
          Custom rel
        </Button>
      </>,
    );

    expect(screen.getByRole('link', { name: 'External' })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
    expect(screen.getByRole('link', { name: 'Custom rel' })).toHaveAttribute(
      'rel',
      'external',
    );
  });

  it('renders a disabled href as an inert link', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <Button href="https://example.com" disabled onClick={onClick}>
        Docs
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).not.toHaveAttribute('href');
    expect(link).not.toHaveAttribute('disabled');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');

    await user.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('navigates with a router link', async () => {
    const { user, router } = renderInRouter(<Button to="/button">Go</Button>);

    const link = await screen.findByRole('link', { name: 'Go' });
    expect(link).toHaveAttribute('href', '/button');

    await user.click(link);
    expect(await screen.findByText('Target page')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/button');
  });

  it('does not navigate with a disabled or loading router link', async () => {
    const onClick = vi.fn();
    const { user, router } = renderInRouter(
      <>
        <Button to="/button" disabled onClick={onClick}>
          Disabled
        </Button>
        <Button to="/button" loading onClick={onClick}>
          Loading
        </Button>
      </>,
    );

    for (const name of ['Disabled', /Loading/]) {
      const link = await screen.findByRole('link', { name });
      expect(link).not.toHaveAttribute('href');
      expect(link).toHaveAttribute('aria-disabled', 'true');
      await user.click(link);
    }

    expect(onClick).not.toHaveBeenCalled();
    expect(router.state.location.pathname).toBe('/');
  });

  it('shares its look through buttonVariants for elements that are not Buttons', () => {
    renderWithProviders(
      <>
        <Button variant="filled" size="lg">
          Button
        </Button>
        <label
          className={buttonVariants({ variant: 'filled', size: 'lg' })}
          htmlFor="upload"
        >
          Upload
        </label>
      </>,
    );

    const button = screen.getByRole('button', { name: 'Button' });
    const label = screen.getByText('Upload');
    for (const className of ['bg-primary-500', 'px-5', 'rounded-md']) {
      expect(button).toHaveClass(className);
      expect(label).toHaveClass(className);
    }
  });
});
