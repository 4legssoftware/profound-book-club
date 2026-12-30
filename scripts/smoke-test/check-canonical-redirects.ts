import { fetchPage } from './http.js';
import type { Results } from './results.js';

const REDIRECT_STATUS = 301;

type RedirectCase = {
  path: string;
  expectedPath: string;
};

const REDIRECTS: RedirectCase[] = [
  { path: '/resources', expectedPath: '/resources/' },
  { path: '/conversations', expectedPath: '/conversations/' },
  { path: '/index.html', expectedPath: '/' },
  { path: '/resources/index.html', expectedPath: '/resources/' },
  { path: '/resources?book=leaders-handbook', expectedPath: '/resources/?book=leaders-handbook' },
  {
    path: '/resources/index.html?book=leaders-handbook',
    expectedPath: '/resources/?book=leaders-handbook',
  },
];

function locationPathAndQuery(location: string, origin: URL): string | null {
  if (!location) {
    return null;
  }
  try {
    const resolved = new URL(location, origin);
    return `${resolved.pathname}${resolved.search}`;
  } catch {
    return null;
  }
}

export async function checkCanonicalRedirects(origin: URL, results: Results): Promise<void> {
  for (const { path, expectedPath } of REDIRECTS) {
    const { fullUrl, statusCode, location, error } = await fetchPage(origin, path);

    if (error) {
      results.fail(`${fullUrl} - ${error}`);
      continue;
    }

    const actual = locationPathAndQuery(location, origin);
    if (statusCode === REDIRECT_STATUS && actual === expectedPath) {
      results.pass(`${fullUrl} - ${statusCode} → ${actual}`);
    } else {
      results.fail(
        `${fullUrl} - expected ${REDIRECT_STATUS} to ${expectedPath}, got ${statusCode} ${location || '(no location)'}`,
      );
    }
  }
}
