import { upcomingBook } from '../../src/content/upcomingBook.js';
import { fetchPage, type FetchResult } from './http.js';
import type { Results } from './results.js';

const PAGES = ['/', '/conversations/', '/resources/'];

const REQUIRED_SECTION_IDS = ['current', 'chronology', 'conversations', 'psa', 'contact'];

const ASTRO_STYLESHEET_PATTERN =
  /rel=["']stylesheet["'][^>]*href=["'][^"']*\/_astro\/[^"']+\.css["']|href=["'][^"']*\/_astro\/[^"']+\.css["'][^>]*rel=["']stylesheet["']/i;

const CONVERSATIONS_PAGE_MARKER = 'class="conversations-page"';
const RESOURCES_PAGE_MARKER = 'class="resources-page"';
const BACK_TO_HOME_LINK = 'Back to the home page';

function requiredSectionIds(): string[] {
  return upcomingBook ? ['upcoming', ...REQUIRED_SECTION_IDS] : REQUIRED_SECTION_IDS;
}

function checkHomePageContent(fullUrl: string, html: string, results: Results): void {
  if (!ASTRO_STYLESHEET_PATTERN.test(html)) {
    results.fail(`${fullUrl} - missing /_astro/ stylesheet link`);
    return;
  }

  results.pass(`${fullUrl} - /_astro/ stylesheet link present`);

  const sectionIds = requiredSectionIds();
  const missing = sectionIds.find((sectionId) => !html.includes(`id="${sectionId}"`));
  if (missing) {
    results.fail(`${fullUrl} - missing section anchor id="${missing}"`);
    return;
  }

  results.pass(`${fullUrl} - section anchors present (${sectionIds.join(', ')})`);
}

function checkConversationsPageContent(fullUrl: string, html: string, results: Results): void {
  if (!html.includes(CONVERSATIONS_PAGE_MARKER)) {
    results.fail(`${fullUrl} - missing conversations page marker`);
    return;
  }

  if (!html.includes(BACK_TO_HOME_LINK)) {
    results.fail(`${fullUrl} - missing back link to the home page`);
    return;
  }

  results.pass(`${fullUrl} - conversations page content present`);
}

function checkResourcesPageContent(fullUrl: string, html: string, results: Results): void {
  if (!html.includes(RESOURCES_PAGE_MARKER)) {
    results.fail(`${fullUrl} - missing resources page marker`);
    return;
  }

  if (!html.includes(BACK_TO_HOME_LINK)) {
    results.fail(`${fullUrl} - missing back link to the home page`);
    return;
  }

  results.pass(`${fullUrl} - resources page content present`);
}

export async function checkPages(origin: URL, results: Results): Promise<void> {
  for (const path of PAGES) {
    const { fullUrl, statusCode, body, error } = await fetchPage(origin, path);

    if (error) {
      results.fail(`${fullUrl} - ${error}`);
      continue;
    }

    if (statusCode < 200 || statusCode >= 400) {
      results.fail(`${fullUrl} - ${statusCode}`);
      continue;
    }

    results.pass(`${fullUrl} - ${statusCode}`);

    if (path === '/') {
      checkHomePageContent(fullUrl, body, results);
    }

    if (path === '/conversations/') {
      checkConversationsPageContent(fullUrl, body, results);
    }

    if (path === '/resources/') {
      checkResourcesPageContent(fullUrl, body, results);
    }
  }

  await checkResourcePdf(origin, results);
}

const RESOURCE_PDF_PATH = '/resource-files/abandon-performance-appraisals.pdf';

function headerValue(headers: FetchResult['headers'], name: string): string {
  const value = headers[name];
  if (Array.isArray(value)) {
    return value.join(',');
  }
  return value ?? '';
}

async function checkResourcePdf(origin: URL, results: Results): Promise<void> {
  const { fullUrl, statusCode, headers, error } = await fetchPage(origin, RESOURCE_PDF_PATH);
  if (error) {
    results.fail(`${fullUrl} - ${error}`);
    return;
  }
  if (statusCode !== 200) {
    results.fail(`${fullUrl} - ${statusCode}`);
    return;
  }

  const contentType = headerValue(headers, 'content-type');
  const disposition = headerValue(headers, 'content-disposition');
  const contentTypeOptions = headerValue(headers, 'x-content-type-options');
  if (!contentType.includes('application/pdf')) {
    results.fail(`${fullUrl} - Content-Type ${contentType || 'missing'}`);
    return;
  }
  if (!disposition.includes('inline')) {
    results.fail(`${fullUrl} - Content-Disposition ${disposition || 'missing'}`);
    return;
  }
  if (contentTypeOptions.toLowerCase() !== 'nosniff') {
    results.fail(`${fullUrl} - X-Content-Type-Options ${contentTypeOptions || 'missing'}`);
    return;
  }

  results.pass(`${fullUrl} - pdf response`);
}
