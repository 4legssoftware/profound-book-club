import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  CANONICAL_ORIGIN,
  checkCanonicals,
  checkPageCanonicals,
  extractCanonicalHrefs,
  hasTrailingSlash,
  isNotFoundPage,
  isProdOrigin,
  pageUrlFromHtmlPath,
  sitemapLocsWithoutCanonical,
} from './check-canonicals.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(root, 'dist');
const tempDirs: string[] = [];

function makeTempDist(): string {
  const dir = mkdtempSync(join(tmpdir(), 'pbc-canonicals-'));
  tempDirs.push(dir);
  return dir;
}

function writeHtml(dir: string, relPath: string, html: string): string {
  const path = join(dir, relPath);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
  return path;
}

after(() => {
  for (const dir of tempDirs) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('canonical helper predicates', () => {
  test('pageUrlFromHtmlPath uses trailing-slash prod URLs', () => {
    assert.equal(pageUrlFromHtmlPath(distDir, join(distDir, 'index.html')), `${CANONICAL_ORIGIN}/`);
    assert.equal(
      pageUrlFromHtmlPath(distDir, join(distDir, 'resources/index.html')),
      `${CANONICAL_ORIGIN}/resources/`,
    );
    assert.equal(
      pageUrlFromHtmlPath(distDir, join(distDir, '404.html')),
      `${CANONICAL_ORIGIN}/404/`,
    );
  });

  test('extractCanonicalHrefs finds rel-first and href-first tags', () => {
    assert.deepEqual(
      extractCanonicalHrefs('<link rel="canonical" href="https://profound-book-club.org/" />'),
      ['https://profound-book-club.org/'],
    );
    assert.deepEqual(
      extractCanonicalHrefs(
        '<link href="https://profound-book-club.org/resources/" rel="canonical">',
      ),
      ['https://profound-book-club.org/resources/'],
    );
    assert.deepEqual(extractCanonicalHrefs('<title>no canonical</title>'), []);
  });

  test('origin, trailing slash, and 404 predicates match the check rules', () => {
    assert.equal(isProdOrigin(`${CANONICAL_ORIGIN}/`), true);
    assert.equal(isProdOrigin('https://stage.profound-book-club.org/'), false);
    assert.equal(hasTrailingSlash(`${CANONICAL_ORIGIN}/resources/`), true);
    assert.equal(hasTrailingSlash(`${CANONICAL_ORIGIN}/resources`), false);
    assert.equal(isNotFoundPage('404.html'), true);
    assert.equal(isNotFoundPage('resources/index.html'), false);
  });
});

describe('single-page canonical checks', () => {
  test('returns one listed canonical when the page matches the sitemap', () => {
    const dir = makeTempDist();
    const path = writeHtml(
      dir,
      'resources/index.html',
      `<link rel="canonical" href="${CANONICAL_ORIGIN}/resources/" />`,
    );
    const result = checkPageCanonicals(dir, path, new Set([`${CANONICAL_ORIGIN}/resources/`]));
    assert.deepEqual(result, { failures: [], listedCanonical: `${CANONICAL_ORIGIN}/resources/` });
  });

  test('reports a missing canonical and skips further checks', () => {
    const dir = makeTempDist();
    const path = writeHtml(dir, 'index.html', '<title>Home</title>');
    const result = checkPageCanonicals(dir, path, new Set([`${CANONICAL_ORIGIN}/`]));
    assert.deepEqual(result, {
      failures: ['index.html: expected exactly one rel=canonical, found 0'],
      listedCanonical: null,
    });
  });

  test('reports origin, trailing slash, and page URL mismatches', () => {
    const dir = makeTempDist();
    const path = writeHtml(
      dir,
      'resources/index.html',
      '<link rel="canonical" href="https://stage.profound-book-club.org/resources" />',
    );
    const result = checkPageCanonicals(dir, path, new Set([`${CANONICAL_ORIGIN}/resources/`]));
    assert.equal(result.listedCanonical, 'https://stage.profound-book-club.org/resources');
    assert.deepEqual(result.failures, [
      'resources/index.html: canonical must use https://profound-book-club.org/, got https://stage.profound-book-club.org/resources',
      'resources/index.html: canonical must use trailing-slash form, got https://stage.profound-book-club.org/resources',
      `resources/index.html: canonical https://stage.profound-book-club.org/resources does not match page URL ${CANONICAL_ORIGIN}/resources/`,
      'resources/index.html: canonical https://stage.profound-book-club.org/resources is not listed in sitemap-0.xml',
    ]);
  });

  test('404 canonical is not listed for sitemap matching', () => {
    const dir = makeTempDist();
    const path = writeHtml(
      dir,
      '404.html',
      `<link rel="canonical" href="${CANONICAL_ORIGIN}/404/" />`,
    );
    const result = checkPageCanonicals(dir, path, new Set([`${CANONICAL_ORIGIN}/`]));
    assert.deepEqual(result, { failures: [], listedCanonical: null });
  });

  test('sitemapLocsWithoutCanonical reports sitemap URLs with no matching page', () => {
    assert.deepEqual(
      sitemapLocsWithoutCanonical(
        new Set([`${CANONICAL_ORIGIN}/`, `${CANONICAL_ORIGIN}/resources/`]),
        new Set([`${CANONICAL_ORIGIN}/`]),
      ),
      [`sitemap loc ${CANONICAL_ORIGIN}/resources/ has no matching built page canonical`],
    );
  });
});

describe('built page canonical URLs', () => {
  test('every HTML page has exactly one prod trailing-slash canonical matching the sitemap', () => {
    if (!existsSync(distDir)) {
      const build = spawnSync('pnpm', ['run', 'build'], {
        cwd: root,
        encoding: 'utf8',
        env: process.env,
      });
      assert.equal(build.status, 0, build.stderr || build.stdout);
    }

    const failures = checkCanonicals(distDir);
    assert.deepEqual(failures, []);
  });
});
