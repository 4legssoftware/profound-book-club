import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  checkInternalHrefs,
  checkPageInternalHrefs,
  extractHrefs,
  isIgnoredInternalPath,
  isMissingTrailingSlash,
  isRootRelativeHref,
  pathnameOf,
} from './check-internal-hrefs.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(root, 'dist');
const tempDirs: string[] = [];

function makeTempDist(): string {
  const dir = mkdtempSync(join(tmpdir(), 'pbc-internal-hrefs-'));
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

describe('internal href helper predicates', () => {
  test('extractHrefs finds double- and single-quoted hrefs', () => {
    assert.deepEqual(extractHrefs('<a href="/resources/">Resources</a>'), ['/resources/']);
    assert.deepEqual(extractHrefs("<a href='/conversations/'>Talks</a>"), ['/conversations/']);
    assert.deepEqual(extractHrefs('<title>no href</title>'), []);
  });

  test('pathnameOf strips query and hash', () => {
    assert.equal(pathnameOf('/resources/?book=leaders-handbook'), '/resources/');
    assert.equal(pathnameOf('/resources?book=leaders-handbook'), '/resources');
    assert.equal(pathnameOf('/#book-x'), '/');
    assert.equal(pathnameOf('/conversations/'), '/conversations/');
  });

  test('root-relative and ignore predicates match the check rules', () => {
    assert.equal(isRootRelativeHref('/resources/'), true);
    assert.equal(isRootRelativeHref('https://example.com/resources/'), false);
    assert.equal(isRootRelativeHref('//cdn.example.com/x'), false);
    assert.equal(isRootRelativeHref('#top'), false);
    assert.equal(isIgnoredInternalPath('/'), true);
    assert.equal(isIgnoredInternalPath('/_astro/page.css'), true);
    assert.equal(isIgnoredInternalPath('/favicon.svg'), true);
    assert.equal(isIgnoredInternalPath('/resource-files/a.pdf'), true);
    assert.equal(isIgnoredInternalPath('/resources'), false);
    assert.equal(isIgnoredInternalPath('/resources/'), false);
  });

  test('isMissingTrailingSlash flags page paths without a slash', () => {
    assert.equal(isMissingTrailingSlash('/conversations'), true);
    assert.equal(isMissingTrailingSlash('/resources?book=leaders-handbook'), true);
    assert.equal(isMissingTrailingSlash('/conversations/'), false);
    assert.equal(isMissingTrailingSlash('/resources/?book=leaders-handbook'), false);
    assert.equal(isMissingTrailingSlash('/'), false);
    assert.equal(isMissingTrailingSlash('/#book-x'), false);
    assert.equal(isMissingTrailingSlash('/favicon.svg'), false);
    assert.equal(isMissingTrailingSlash('/_astro/index.css'), false);
    assert.equal(isMissingTrailingSlash('https://profound-book-club.org/conversations'), false);
  });
});

describe('single-page internal href checks', () => {
  test('passes when every internal page href uses a trailing slash', () => {
    const dir = makeTempDist();
    const path = writeHtml(
      dir,
      'index.html',
      [
        '<a href="/">Home</a>',
        '<a href="/conversations/">Conversations</a>',
        '<a href="/resources/?book=leaders-handbook">Book</a>',
        '<a href="/#book-x">Anchor</a>',
        '<a href="/favicon.svg">Icon</a>',
        '<link href="/_astro/page.css" rel="stylesheet" />',
      ].join(''),
    );
    assert.deepEqual(checkPageInternalHrefs(dir, path), []);
  });

  test('reports each extensionless page href', () => {
    const dir = makeTempDist();
    const path = writeHtml(
      dir,
      'resources/index.html',
      [
        '<a href="/conversations">Talks</a>',
        '<a href="/resources?book=new-economics">Book</a>',
        '<a href="/resources/">Ok</a>',
      ].join(''),
    );
    assert.deepEqual(checkPageInternalHrefs(dir, path), [
      'resources/index.html: internal href must use trailing-slash form, got /conversations',
      'resources/index.html: internal href must use trailing-slash form, got /resources?book=new-economics',
    ]);
  });
});

describe('built page internal hrefs', () => {
  test('every HTML page uses trailing-slash form for internal page hrefs', () => {
    if (!existsSync(distDir)) {
      const build = spawnSync('pnpm', ['run', 'build'], {
        cwd: root,
        encoding: 'utf8',
        env: process.env,
      });
      assert.equal(build.status, 0, build.stderr || build.stdout);
    }

    const failures = checkInternalHrefs(distDir);
    assert.deepEqual(failures, []);
  });
});
