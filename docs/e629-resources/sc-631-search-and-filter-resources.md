# Search and filter resources by title, book, and topic [sc-631]

**Shortcut:** [sc-631](https://app.shortcut.com/4legssoftware/story/631)

**Related epic:** [Resources — companion documents for the books we read](e629-resources.md)
([epic 629](https://app.shortcut.com/4legssoftware/epic/629)). This is Story 2: client-side search and filters on
`/resources`, with state in `?book=&topic=&q=` so filtered views can be shared and linked. It inherits the epic's
static Astro + browser-script approach and the progressive-enhancement rule (full list with JavaScript off). It does
**not** take on chronology pills ([sc-632](https://app.shortcut.com/4legssoftware/story/632)), the current-book
Additional Resources block ([sc-634](https://app.shortcut.com/4legssoftware/story/634)), or per-book kits
([sc-678](https://app.shortcut.com/4legssoftware/story/678)+). Hosting ([sc-633](sc-633-host-resource-pdfs.md)) and
the catalog page ([sc-630](sc-630-resource-catalog-and-page.md)) are already done.

## Summary

Let visitors narrow the Resources page by searching titles and filtering by book and topic, as in the
`profound-conversations` prototype. Filters live in the URL so filtered views can be shared and linked to from
elsewhere on the site.

## Acceptance Criteria

- [x] A search box matches resource titles and descriptions (case-insensitive)
- [x] A book filter lists the books that have resources. A topic filter lists the catalog's topics
- [x] Search, book, and topic combine
- [x] The state is kept in `?book=&topic=&q=`. Loading a URL with those parameters applies them
- [x] Clicking a related book on a resource applies that book's filter
- [x] A reset control clears all filters. A live result count reads e.g. `12 resources of 80`
- [x] An empty result shows `No matching resources` with a way to clear the filters
- [x] With JavaScript off, the page still lists every resource
- [x] Filtering logic has unit tests (book, topic, combined with search), mirroring the prototype's `resources.test.ts`

## Scope

**In:** client-side search and filtering on the static page; unit tests for `filterResources`; related-book links that
set the book filter; styles for the filter bar, count, and empty state.

**Out:** server-side search, full-text search inside the PDFs, chronology pills (sc-632), current-book block (sc-634),
PDF hosting or kit publishing. No `4ls-org` or CDK change.

## Split recommendation

One story is enough. The epic already sized Story 2 as search/filter on `/resources`. The work is one repo and one
visitor surface; segments below keep the new test runner and the UI on separate commits.

## Related implementation

Repo: `profound-book-club` only.

**Already in place (sc-630 / sc-633):**

- `src/content/resources.ts` already exports `filterResources`, `resourceTopics`, `resourceBooks`, and `resources`.
  `filterResources` matches the prototype: book id, topic, and a case-insensitive `q` over title, description,
  attribution, topics, and related book titles (broader than the AC minimum of title + description — keep it).
- Catalog is still the Leader's Handbook kit (12 Sergent titles + Germ Theory). Paired book ids on those rows today
  are `leaders-handbook`, `new-economics`, `win-win`, and `out-of-the-crisis`. The book filter should list only books
  that appear on at least one catalog row, not the full 18-entry `resourceBooks` table.
- `src/pages/resources.astro` SSRs the full sorted list with related books as plain text (`resource-related-book`
  spans). sc-630 question 6 deferred filter links to this story — turn those into controls that set `book`.
- `src/styles/resources.css` has list/row styles; filter bar, count, and empty-state rules still need to come over
  from the prototype's `pbc.css` (`.resource-filters`, `.resources-count`, `.resources-empty`, responsive grid).

**Prototype reference (`profound-conversations`):**

- `src/routes/resources.tsx` — search input, book/topic selects (`All books` / `All topics`), reset, live count
  (`N resources` or `N resources of M` when any filter is active), related-book links that merge `book` into the
  current search, empty state with clear. URL keys: `book`, `topic`, `q`.
- `src/content/resources.test.ts` — book filter, topic filter, combined book+topic+q, plus permission/attribution
  checks. Port the **filter** cases; adapt assertions to the live catalog (do not keep the prototype's
  `twenty-things` / `A Chain of PDSAs` expectations — those rows are not shipped yet). Permission tests already
  belong to sc-630/633 behavior; optional to include a thin `permittedFiles` case if cheap.

**Client approach (Astro, no React):**

- SSR every resource in the HTML so noscript still shows the full list (AC).
- Add a small page script that reads `URLSearchParams`, applies `filterResources` (or equivalent DOM filtering with
  `data-book-ids` / `data-topics` / searchable text on each row), updates visibility, count, and the empty state, and
  writes the query string back with `history.replaceState`. Prefer importing shared filter logic rather than
  re-implementing it in the script — e.g. a small module under `src/` that both the unit tests and the page script
  can use (or keep using `filterResources` from `resources.ts` via a bundled client entry).
- Native `<input type="search">` and `<select>` (no shadcn/lucide port). Match existing cream / Fraunces / JetBrains
  Mono look.
- Omit empty query keys from the URL when updating (`/resources?book=leaders-handbook`, not `?book=…&topic=&q=`).
  Loading still accepts any subset of the three keys. Unknown `book` / `topic` values yield an empty filtered set
  (same as no match), with the empty state and clear control available.
- Related-book control: set `book` to that id; keep existing `topic` and `q` (prototype behavior).
- Result count: when no filters are active, show `N resources` (N = catalog length). When any filter is active, show
  `N resources of M` (prototype). Pluralize `resource` / `resources`.

**Tests and CI:**

- Root `package.json` has no app `test` script today (only CDK Jest under `infrastructure/`). This story adds one:
  Node's built-in test runner (`node:test` + `node:assert/strict`), matching the prototype, run via `tsx` (already a
  root dependency). Suggested script: `"test": "tsx --test src/**/*.test.ts"` (or an explicit path list if globbing
  is awkward on the runner).
- Add a **separate parallel job** (e.g. `unit-test`) in `.github/workflows/main.yml` and `pr.yml` that runs
  `pnpm test`. Do not fold it into the lint job. On `main.yml`, include it in the same gate set as lint/build/
  `cdk-test` before deploy (and in the final success/failure aggregation).

**External links / smoke:**

- Same-origin `/resources?…` links are not external. No `docs/external-links.md` change expected. Still run
  `pnpm run check-external-links` on the UI segment if the built page gains any new absolute `http(s)` href.
- Smoke can keep fetching `/resources` as HTML; optional assertion that the filter region or a known control is
  present. Deep filter behavior is covered by unit tests + a manual/dev URL check.

## Questions

1. **Book filter options** — Decided: list only books that appear on at least one catalog resource (AC), using
   titles from `resourceBooks`. Do not list the full chronology table.
2. **Search corpus** — Decided: keep the existing `filterResources` fields (title, description, attribution, topics,
   related book titles). AC's "titles and descriptions" is the minimum; the broader match is already ported and
   matches the prototype.
3. **Empty query keys** — Decided: omit empty `book` / `topic` / `q` from the URL when writing history. Accept any
   subset on load.
4. **Related-book click** — Decided: set `book` only; keep current `topic` and `q` (prototype).
5. **Unknown filter values** — Decided: treat unknown `book` or `topic` as a filter that matches nothing; show the
   empty state with a clear control.
6. **UI toolkit** — Decided: native search input and selects; no React/shadcn/icon pack for this page.
7. **Test runner** — Decided: add root `pnpm test` with `node:test` via `tsx`. Run it in a **separate parallel CI
   job** (not a step inside lint) on `main.yml` and `pr.yml`, gated with the other Commit checks. Adapt filter test
   cases to the shipped catalog.

## Implementation Checklist

### Segment 1 — Unit tests for `filterResources` and CI hook (`profound-book-club`)

Verification-first: lock filter behavior before the UI depends on URL params. Independently shippable (no visitor UI
change yet).

- [x] Questions 1–7 are decided in this doc.
- [x] Add `src/content/resources.test.ts` covering at least: book filter, topic filter, and book + topic + `q`
      combined (mirror the prototype's three filter cases; use titles/ids that exist in the current catalog, e.g.
      `leaders-handbook`, `Leadership & culture`, and a distinctive search string such as `abandon`).
- [x] Add root `"test"` script in `package.json` that runs those tests with `tsx` / `node:test`.
- [x] Run `pnpm test` and confirm the three filter cases pass.
- [x] Add a parallel `unit-test` job (name flexible) to `.github/workflows/main.yml` and `.github/workflows/pr.yml`
      that runs `pnpm test`. Wire it into `main.yml` deploy `needs` and the final status aggregation alongside lint,
      build, and `cdk-test`.
- [x] `pnpm run lint`, `pnpm run format:check`, `pnpm run check`, and `pnpm test`.
- [x] Commit and push to `main`: `[sc-631] Add unit tests for resource filters`. No `[skip ci]`.
- [x] That pipeline is green (`unit-test` job passes) before Segment 2.

### Segment 2 — Filter UI, URL sync, related-book links, empty state (`profound-book-club`)

Ship the visitor-facing filters. SSR still emits the full list; the script applies filters when JavaScript runs.

- [x] On `resources.astro`, add the filter bar (`role="search"`): search input, book `<select>` (books with resources
      + "All books"), topic `<select>` (`resourceTopics` + "All topics"), and a reset control.
- [x] Add live result count and empty state (`No matching resources` + clear), matching questions 1–5.
- [x] Wire a client script: read/write `book` / `topic` / `q` in the URL; apply filters; update count and empty state;
      reset clears all. Prefer shared `filterResources` over a second implementation.
- [x] Change related-book plain text into controls/links that set the book filter (question 4) without a full
      navigation that loses progressive enhancement awkwardly — same-page URL update is enough.
- [x] Styles in `src/styles/resources.css` for filters, count, and empty state (prototype layout as reference);
      keep mobile layout readable.
- [x] Confirm with JavaScript disabled (browser setting or curl of HTML) that every resource row is still in the
      document. **Verify:** `rg -o 'data-resource-id="[^"]+"' dist/resources/index.html | wc -l` → `13` (all catalog
      rows present in static HTML).
- [x] `pnpm run lint`, `pnpm run format:check`, `pnpm run check`, `pnpm test`, and `pnpm run build`. Run
      `pnpm run check-external-links` if any new absolute visitor URL appeared (expect none).
- [x] Deploy content to dev (`source scripts/pro-dev.sh`, then `./scripts/deploy-content-dev.sh`). Spot-check
      `https://dev.profound-book-club.org/resources`: filters, count, reset, related-book click, empty state, and
      deep links such as `/resources?book=leaders-handbook` and a combined `book` + `topic` + `q` URL. Confirm before
      commit.
- [x] Commit and push to `main`: `[sc-631] Add search and filters on the Resources page`. No `[skip ci]`.
- [x] That pipeline is green through Production. Spot-check `https://profound-book-club.org/resources` and one
      filtered URL.

### Final

- [x] Segment 2's pipeline run is green (`e427cd8`, Main success). Dev was checked before the Segment 2 push.
      Prod spot-check: `/resources` and
      `/resources?book=leaders-handbook&topic=Leadership%20%26%20culture&q=abandon` → `1 resource of 13`.
- [x] Coverage: `filterResources` unit tests in the parallel `unit-test` CI job; build/smoke still cover
      `/resources`. No CDK change.
- [x] Long files: `resources.astro` 177, `resource-filters.ts` 94, `resources.css` 326, `resources.ts` 225. CSS is
      over ~200 but one cohesive page stylesheet (intro → filters → rows → responsive); not hard enough to follow to
      warrant a split segment. Script left compact.
- [x] Story-kickoff alignment: questions answered; Segment 1 lands tests + CI; Segment 2 lands UI and URL sync.

## Notes

- Stories 1 → 2 → 3 need no new PDFs. sc-632 depends on this story's `book` URL parameter.
- sc-634's `Browse resources →` also needs `?book={current id}` from this story.
- Catalog growth from later kits automatically widens the book filter as new `bookIds` appear — no filter-list
  hardcoding beyond deriving options from the catalog.
