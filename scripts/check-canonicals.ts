#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, statSync } from 'fs';
import { dirname, join, relative, resolve } from 'path';
import { pathToFileURL, fileURLToPath } from 'url';

export const CANONICAL_ORIGIN = 'https://profound-book-club.org';
const CANONICAL_HREF_PATTERN =
  /<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']\s*\/?>|<link\s+href=["']([^"']+)["']\s+rel=["']canonical["']\s*\/?>/gi;
const NOT_FOUND_HTML = '404.html';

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

export function pageUrlFromHtmlPath(distDir: string, htmlPath: string): string {
  const rel = relativeHtmlPath(distDir, htmlPath);
  if (rel === 'index.html') {
    return `${CANONICAL_ORIGIN}/`;
  }
  if (rel.endsWith('/index.html')) {
    return `${CANONICAL_ORIGIN}/${rel.slice(0, -'index.html'.length)}`;
  }
  if (rel.endsWith('.html')) {
    return `${CANONICAL_ORIGIN}/${rel.slice(0, -'.html'.length)}/`;
  }
  throw new Error(`Unexpected HTML path: ${rel}`);
}

export function extractCanonicalHrefs(html: string): string[] {
  const hrefs: string[] = [];
  for (const match of html.matchAll(CANONICAL_HREF_PATTERN)) {
    const href = match[1] ?? match[2];
    if (href) {
      hrefs.push(href);
    }
  }
  return hrefs;
}

function sitemapLocs(sitemapPath: string): string[] {
  const xml = readFileSync(sitemapPath, 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

export function isProdOrigin(href: string): boolean {
  return href.startsWith(`${CANONICAL_ORIGIN}/`);
}

export function hasTrailingSlash(href: string): boolean {
  return href.endsWith('/');
}

export function isNotFoundPage(rel: string): boolean {
  return rel === NOT_FOUND_HTML;
}

function setupFailures(distDir: string, sitemapPath: string): string[] {
  if (!existsSync(distDir)) {
    return [`No build output at ${distDir}. Build the site first: pnpm run build`];
  }
  if (!existsSync(sitemapPath)) {
    return [`Missing ${sitemapPath}`];
  }
  return [];
}

export function checkPageCanonicals(
  distDir: string,
  htmlPath: string,
  expectedFromSitemap: Set<string>,
): { failures: string[]; listedCanonical: string | null } {
  const rel = relativeHtmlPath(distDir, htmlPath);
  const html = readFileSync(htmlPath, 'utf8');
  const hrefs = extractCanonicalHrefs(html);
  const expectedUrl = pageUrlFromHtmlPath(distDir, htmlPath);

  if (hrefs.length !== 1) {
    return {
      failures: [`${rel}: expected exactly one rel=canonical, found ${hrefs.length}`],
      listedCanonical: null,
    };
  }

  const href = hrefs[0];
  const failures: string[] = [];

  if (!isProdOrigin(href)) {
    failures.push(`${rel}: canonical must use ${CANONICAL_ORIGIN}/, got ${href}`);
  }
  if (!hasTrailingSlash(href)) {
    failures.push(`${rel}: canonical must use trailing-slash form, got ${href}`);
  }
  if (href !== expectedUrl) {
    failures.push(`${rel}: canonical ${href} does not match page URL ${expectedUrl}`);
  }

  if (isNotFoundPage(rel)) {
    return { failures, listedCanonical: null };
  }

  if (!expectedFromSitemap.has(href)) {
    failures.push(`${rel}: canonical ${href} is not listed in sitemap-0.xml`);
  }

  return { failures, listedCanonical: href };
}

export function sitemapLocsWithoutCanonical(
  expectedFromSitemap: Set<string>,
  pageCanonicals: Set<string>,
): string[] {
  const failures: string[] = [];
  for (const loc of expectedFromSitemap) {
    if (!pageCanonicals.has(loc)) {
      failures.push(`sitemap loc ${loc} has no matching built page canonical`);
    }
  }
  return failures;
}

export function checkCanonicals(distDir: string): string[] {
  const sitemapPath = join(distDir, 'sitemap-0.xml');
  const missing = setupFailures(distDir, sitemapPath);
  if (missing.length > 0) {
    return missing;
  }

  const expectedFromSitemap = new Set(sitemapLocs(sitemapPath));
  const failures: string[] = [];
  if (expectedFromSitemap.size === 0) {
    failures.push(`${sitemapPath} has no <loc> entries`);
  }

  const pageCanonicals = new Set<string>();
  for (const htmlPath of htmlFiles(distDir)) {
    const page = checkPageCanonicals(distDir, htmlPath, expectedFromSitemap);
    failures.push(...page.failures);
    if (page.listedCanonical) {
      pageCanonicals.add(page.listedCanonical);
    }
  }

  failures.push(...sitemapLocsWithoutCanonical(expectedFromSitemap, pageCanonicals));
  return failures;
}

function main(): void {
  const failures = checkCanonicals(join(repoRoot(), 'dist'));
  if (failures.length > 0) {
    for (const failure of failures) {
      console.error(failure);
    }
    process.exit(1);
  }
  console.log('All built HTML pages declare a matching prod canonical URL');
}

const invokedAsScript =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedAsScript) {
  main();
}
