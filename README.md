# styles

The style guide for Allbin, the gallery of its base components, and the source of the `@allbin/ui` npm package.

The gallery is at https://allbin.github.io/styles.

## The `@allbin/ui` package

Components that must look and behave the same in every application are published from this repo as `@allbin/ui`, so the applications get them as a dependency and not as a copy. `src/index.ts` lists what the package exports. So far that is the app launcher.

### Using it in an application

```sh
npm install @allbin/ui
```

1. Let Tailwind read the package's class names, in the application's main CSS file:

   ```css
   @source '../node_modules/@allbin/ui/lib';
   ```

   The components use the shared colour tokens (`bg-background-50`, `text-text-950`, `bg-primary-500` and so on), so they take on the application's own palette and dark mode.

2. Add the package's texts to the application's `IntlProvider`:

   ```tsx
   import { messages } from '@allbin/ui';

   <IntlProvider locale="sv" messages={{ ...messages.sv, ...ownMessages }}>
   ```

3. Put the launcher in the top bar:

   ```tsx
   import { AppLauncher } from '@allbin/ui';

   <AppLauncher authApiUrl={authApiUrl} currentApplicationId={applicationId} />;
   ```

   It lists the applications from auth-api's `GET /applications`, read with the AllAuth session cookie, once per page load. Each one links to its home page as set in AllAuth; one the user cannot sign in to is shown locked. `currentApplicationId` is optional: without it, the current application is the one whose home page the current address is under. An application that changes user without loading the page again calls `resetLauncherApps()` to fetch the list for the new user.

The popover is rendered on `<body>`, so the theme class (`dark`) has to be on `<html>` or `<body>` for it to follow the theme.

### Adding to the package

Build the component in `src/components` on the core components, give it a gallery route, and export it from `src/index.ts`. A package it imports has to be in `dependencies` or `peerDependencies`: `npm run build:lib` fails otherwise, because a `devDependency` is not installed in the applications.

To try a change in an application before it is released, pack it and install the tarball:

```sh
npm run build:lib && npm pack
cd ../some-application && npm install ../styles/allbin-ui-0.1.0.tgz
```

Install the tarball, not the folder: a linked folder brings its own copy of React.

### Releases

Merging to `master` publishes, and only `master` is published, also when the workflow is started by hand. The `Publish @allbin/ui` workflow builds the package and publishes the next patch version, unless the build is the same as the latest release (a change to the gallery alone publishes nothing). For a change that needs a new minor or major version, raise `version` in `package.json` in the same pull request.

The workflow uses npm trusted publishing, so there is no token. It needs setting up once on npmjs.com, by someone with rights to the `@allbin` scope: publish the first version by hand (`npm run build:lib && npm publish --access public`), then add this repo, `release.yaml` and the environment `npm` as a trusted publisher in the package's settings. In this repo's settings, restrict the `npm` environment to the `master` branch, so that a branch that edits the workflow still cannot publish.

## Developing

```sh
npm install
npm start        # the gallery, on http://localhost:3030
npm test
npm run lint
npm run build    # the gallery site, into dist/
npm run build:lib  # the npm package, into lib/
```
