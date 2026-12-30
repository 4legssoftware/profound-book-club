#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, statSync } from 'fs';
import { dirname, join, relative, resolve } from 'path';
import { pathToFileURL, fileURLToPath } from 'url';

const HREF_PATTERN = /href\s*=\s*["']([^"']+)["']/gi;

function repoRoot(): string {
  return join(dirname(fileURLToPath(import.meta.url)), '..');
}

function htmlFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      files.push(...htmlFiles(path));
    } else if (entry.endsWith('.html')) {
      files.push(path);
    }
  }
  return files;
}

function relativeHtmlPath(distDir: string, htmlPath: string): string {
  return relative(distDir, htmlPath).split('\\').join('/');
}

export function extractHrefs(html: string): string[] {
  return [...html.matchAll(HREF_PATTERN)].map((match) => match[1]);
}

export function isRootRelativeHref(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//');
}

export function pathnameOf(href: string): string {
  const withoutHash = href.split('#')[0] ?? '';
  const path = withoutHash.split('?')[0] ?? '';
  return path === '' ? '/' : path;
}

export function isIgnoredInternalPath(pathname: string): boolean {
  if (pathname === '/') {
    return true;
  }
  if (pathname.startsWith('/_astro/')) {
    return true;
  }
  const lastSegment = pathname.split('/').pop() ?? '';
  return lastSegment.includes('.');
}

export function isMissingTrailingSlash(href: string): boolean {
  if (!isRootRelativeHref(href)) {
    return false;
  }
  const pathname = pathnameOf(href);
  if (isIgnoredInternalPath(pathname)) {
    return false;
  }
  return !pathname.endsWith('/');
}

export function checkPageInternalHrefs(distDir: string, htmlPath: string): string[] {
  const rel = relativeHtmlPath(distDir, htmlPath);
  const html = readFileSync(htmlPath, 'utf8');
  const failures: string[] = [];

  for (const href of extractHrefs(html)) {
    if (isMissingTrailingSlash(href)) {
      failures.push(`${rel}: internal href must use trailing-slash form, got ${href}`);
    }
  }

  return failures;
}

export function checkInternalHrefs(distDir: string): string[] {
  if (!existsSync(distDir)) {
    return [`No build output at ${distDir}. Build the site first: pnpm run build`];
  }

  const failures: string[] = [];
  for (const htmlPath of htmlFiles(distDir)) {
    failures.push(...checkPageInternalHrefs(distDir, htmlPath));
  }
  return failures;
}

function main(): void {
  const failures = checkInternalHrefs(join(repoRoot(), 'dist'));
  if (failures.length > 0) {
    for (const failure of failures) {
      console.error(failure);
    }
    process.exit(1);
  }
  console.log('All built HTML pages use trailing-slash form for internal page hrefs');
}

const invokedAsScript =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedAsScript) {
  main();
}
