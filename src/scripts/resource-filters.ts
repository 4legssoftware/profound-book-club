import { filterResources, resources } from '../content/resources';

type Filters = { book: string; topic: string; q: string };

function readFilters(): Filters {
  const params = new URLSearchParams(window.location.search);
  return {
    book: params.get('book') ?? '',
    topic: params.get('topic') ?? '',
    q: params.get('q') ?? '',
  };
}

function writeFilters(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.book) params.set('book', filters.book);
  if (filters.topic) params.set('topic', filters.topic);
  if (filters.q) params.set('q', filters.q);
  const query = params.toString();
  const url = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState(null, '', url);
}

function initResourceFilters() {
  const page = document.querySelector<HTMLElement>('.resources-page');
  if (!page) return;

  const searchInput = page.querySelector<HTMLInputElement>('#resource-search');
  const bookSelect = page.querySelector<HTMLSelectElement>('#resource-book');
  const topicSelect = page.querySelector<HTMLSelectElement>('#resource-topic');
  const resetButton = page.querySelector<HTMLButtonElement>('.resource-reset');
  const countEl = page.querySelector<HTMLElement>('.resources-count');
  const emptyEl = page.querySelector<HTMLElement>('.resources-empty');
  const rows = [...page.querySelectorAll<HTMLElement>('.resource-row')];

  if (!searchInput || !bookSelect || !topicSelect || !resetButton || !countEl || !emptyEl) {
    return;
  }

  const apply = (filters: Filters) => {
    searchInput.value = filters.q;
    bookSelect.value = filters.book;
    topicSelect.value = filters.topic;

    const visible = filterResources(resources, {
      book: filters.book || undefined,
      topic: filters.topic || undefined,
      q: filters.q || undefined,
    });
    const visibleIds = new Set(visible.map((resource) => resource.id));

    for (const row of rows) {
      const id = row.dataset.resourceId;
      row.hidden = !id || !visibleIds.has(id);
    }

    const active = Boolean(filters.book || filters.topic || filters.q);
    const label = visible.length === 1 ? 'resource' : 'resources';
    countEl.textContent = active
      ? `${visible.length} ${label} of ${resources.length}`
      : `${visible.length} ${label}`;

    emptyEl.hidden = visible.length > 0;
    resetButton.disabled = !active;
  };

  const update = (patch: Partial<Filters>) => {
    const next = { ...readFilters(), ...patch };
    writeFilters(next);
    apply(next);
  };

  searchInput.addEventListener('input', () => update({ q: searchInput.value }));
  bookSelect.addEventListener('change', () => update({ book: bookSelect.value }));
  topicSelect.addEventListener('change', () => update({ topic: topicSelect.value }));
  resetButton.addEventListener('click', () => update({ book: '', topic: '', q: '' }));

  page.querySelectorAll<HTMLAnchorElement>('.resource-related-book').forEach((link) => {
    link.addEventListener('click', (event) => {
      const book = link.dataset.bookId;
      if (!book) return;
      event.preventDefault();
      update({ book });
    });
  });

  emptyEl.querySelectorAll<HTMLButtonElement>('[data-clear-filters]').forEach((button) => {
    button.addEventListener('click', () => update({ book: '', topic: '', q: '' }));
  });

  apply(readFilters());
}

initResourceFilters();
