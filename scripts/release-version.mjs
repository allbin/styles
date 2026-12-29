// Decides what the publish workflow releases, after `npm run build:lib`.
//
// Prints `publish=true|false` and `version=x.y.z` for $GITHUB_OUTPUT. The
// version is the one to publish, or the release the build already equals when
// there is nothing to publish.
//
// The version to publish is the one in package.json, with the patch number raised past
// what is already published for the same major.minor. So a merge needs no
// version bump of its own; raise the major or minor in package.json for a
// change that needs one.
//
// Nothing is published when the build is the same as the latest release, so a
// change to the gallery alone does not send a new version to the apps.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const run = (command, args, options = {}) =>
  execFileSync(command, args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
    ...options,
  });

/** Every published version, empty when the package does not exist yet. */
function publishedVersions() {
  try {
    const versions = JSON.parse(run(npm, ['view', pkg.name, 'versions', '--json']));
    return Array.isArray(versions) ? versions : [versions];
  } catch (error) {
    if (`${error.stdout}${error.stderr}`.includes('E404')) {
      return [];
    }
    throw error;
  }
}

const parse = (version) => version.split('.').map(Number);
const compare = (a, b) => {
  const [x, y] = [parse(a), parse(b)];
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

export function nextVersion(base, published) {
  const [major, minor, patch] = parse(base);
  const sameLine = published
    .filter((version) => /^\d+\.\d+\.\d+$/.test(version))
    .map(parse)
    .filter(([m, n]) => m === major && n === minor);
  if (sameLine.length === 0) {
    return base;
  }
  const highest = Math.max(...sameLine.map(([, , p]) => p));
  return `${major}.${minor}.${Math.max(patch, highest + 1)}`;
}

/** The files of a build that decide what an application gets. */
function fingerprint(directory) {
  const files = {};
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (!entry.name.endsWith('.map')) {
        const name = path.relative(directory, full).split(path.sep).join('/');
        files[name] = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
      }
    }
  };
  walk(path.join(directory, 'lib'));
  const manifest = JSON.parse(
    fs.readFileSync(path.join(directory, 'package.json'), 'utf8'),
  );
  files['package.json'] = JSON.stringify([
    manifest.dependencies,
    manifest.peerDependencies,
    manifest.exports,
  ]);
  return JSON.stringify(Object.entries(files).sort(([a], [b]) => a.localeCompare(b)));
}

/** Whether the build in lib/ equals a release, given as an npm package spec. */
export function sameAsRelease(spec) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'release-'));
  try {
    run(npm, ['pack', spec, '--pack-destination', temp]);
    const tarball = fs.readdirSync(temp).find((name) => name.endsWith('.tgz'));
    run('tar', ['-xzf', tarball], { cwd: temp });
    const release = path.join(temp, 'package');
    // A release published without its build (0.1.0 was) equals no build.
    if (!fs.existsSync(path.join(release, 'lib'))) {
      return false;
    }
    return fingerprint(release) === fingerprint(root);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

if (process.argv[1] === import.meta.filename) {
  const published = publishedVersions();
  const latest = [...published].sort(compare).at(-1);
  const publish =
    latest === undefined || !sameAsRelease(`${pkg.name}@${latest}`);
  console.log(`publish=${publish}`);
  console.log(
    `version=${publish ? nextVersion(pkg.version, published) : latest}`,
  );
}
