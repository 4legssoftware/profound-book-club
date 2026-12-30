#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, statSync } from 'fs';
import { dirname, join, relative, resolve } from 'path';
import { pathToFileURL, fileURLToPath } from 'url';

const CANONICAL_ORIGIN = 'https://profound-book-club.org';
const CANONICAL_HREF_PATTERN =
  /<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']\s*\/?>|<link\s+href=["']([^"']+)["']\s+rel=["']canonical["']\s*\/?>/gi;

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

function pageUrlFromHtmlPath(distDir: string, htmlPath: string): string {
  const rel = relative(distDir, htmlPath).split('\\').join('/');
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

function extractCanonicalHrefs(html: string): string[] {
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

export function checkCanonicals(distDir: string): string[] {
  const failures: string[] = [];
  const sitemapPath = join(distDir, 'sitemap-0.xml');

  if (!existsSync(distDir)) {
    return [`No build output at ${distDir}. Build the site first: pnpm run build`];
  }
  if (!existsSync(sitemapPath)) {
    return [`Missing ${sitemapPath}`];
  }

  const expectedFromSitemap = new Set(sitemapLocs(sitemapPath));
  if (expectedFromSitemap.size === 0) {
    failures.push(`${sitemapPath} has no <loc> entries`);
  }

  const pages = htmlFiles(distDir);
  const pageCanonicals = new Set<string>();

  for (const htmlPath of pages) {
    const rel = relative(distDir, htmlPath).split('\\').join('/');
    const html = readFileSync(htmlPath, 'utf8');
    const hrefs = extractCanonicalHrefs(html);
    const expectedUrl = pageUrlFromHtmlPath(distDir, htmlPath);

    if (hrefs.length !== 1) {
      failures.push(`${rel}: expected exactly one rel=canonical, found ${hrefs.length}`);
      continue;
    }

    const href = hrefs[0];
    if (!href.startsWith(`${CANONICAL_ORIGIN}/`)) {
      failures.push(`${rel}: canonical must use ${CANONICAL_ORIGIN}/, got ${href}`);
    }
    if (!href.endsWith('/')) {
      failures.push(`${rel}: canonical must use trailing-slash form, got ${href}`);
    }
    if (href !== expectedUrl) {
      failures.push(`${rel}: canonical ${href} does not match page URL ${expectedUrl}`);
    }

    if (rel !== '404.html') {
      pageCanonicals.add(href);
      if (!expectedFromSitemap.has(href)) {
        failures.push(`${rel}: canonical ${href} is not listed in sitemap-0.xml`);
      }
    }
  }

  for (const loc of expectedFromSitemap) {
    if (!pageCanonicals.has(loc)) {
      failures.push(`sitemap loc ${loc} has no matching built page canonical`);
    }
  }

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
