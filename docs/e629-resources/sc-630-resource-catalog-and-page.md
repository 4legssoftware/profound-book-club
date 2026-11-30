# Add the resource catalog and a Resources page [sc-630]

**Shortcut:** [sc-630](https://app.shortcut.com/4legssoftware/story/630)

**Related epic:** [Resources — companion documents for the books we read](e629-resources.md)
([epic 629](https://app.shortcut.com/4legssoftware/epic/629)). This is Story 1: the typed catalog and a static
`/resources` list. It inherits the epic's delivery decisions (PDFs only when published; `permitted` gates links) and
does **not** take on search/filters ([sc-631](https://app.shortcut.com/4legssoftware/story/631)), chronology pills
([sc-632](https://app.shortcut.com/4legssoftware/story/632)), PDF hosting ([sc-633](https://app.shortcut.com/4legssoftware/story/633)),
or the catalog-driven current-book block ([sc-634](https://app.shortcut.com/4legssoftware/story/634)).

## Summary

Port the typed resource catalog from the `profound-conversations` prototype into the Astro site and add a `/resources`
page that lists every resource. Add a `Resources` item to the nav.

## Acceptance Criteria

- [x] `src/content/resources.ts` holds a typed, static catalog (id, title, attribution, description, related book ids,
      topics, files), using the existing chronology book ids
- [x] Each file has a `permitted` flag. Only permitted files with a URL ever get a link
- [x] `/resources` shows an intro with Sources links for The Sergent Results Group and SPC Press, credits each row
      (including Germ Theory as Myron Tribus · SPC Press), and lists every resource (title, topic, related books,
      description) — scoped to The Leader's Handbook kit for this ship
- [x] Resources with no permitted PDF read `Not yet available`
- [x] The nav has a `Resources` item that goes to `/resources`
- [x] The page has its own title and description, and a link back to the home page, matching `/conversations`
- [x] Smoke tests cover `/resources`
- [x] sergentresults.com is added to the external link list and check

## Scope

**In:** catalog, static page, nav item, smoke and external-link coverage.

**Out:** search and filters, chronology links, PDF hosting, and the current-book block (separate stories). Do not
replace the short Germ Theory list already on the current book from [sc-639](sc-639-signals-and-levers.md); sc-634
owns that unification.

## Split recommendation

One story is enough. The epic already sized Story 1 as catalog + static list + nav. The work is one repo and one
visitor surface; segments below keep commits reviewable without a second Shortcut ticket.

## Related implementation

Repo: `profound-book-club` only. No CDK and no `4ls-org` change.

**Prototype (source of truth for data shape):** `profound-conversations` —

- `src/content/resources.ts` (~127 lines): types, `attributionUrl`, `resourceSources`, `resourceBooks` (18 ids that
  match live chronology), seven topics, ~69 Sergent titles built from `groups`, plus
  `germ-theory-of-management` with a permitted SPC Press PDF. `permittedFiles` currently allows `https://` or a
  Lovable asset prefix (`/__l5e/…`); drop the Lovable branch when porting. `filterResources` belongs with the catalog
  module for sc-631; port it now so later stories do not re-edit the file for helpers alone.
- `src/routes/resources.tsx`: section header `§ COMPANION MATERIALS` / `Resources — for deeper inquiry`, intro +
  editorial note, Sources line, filters (out of scope), list rows (topic, title, attribution link, description,
  related books, file or `Not yet available`), back link. Title/description meta match the Conversations pattern.
- `src/content/resources.test.ts`: filter and permission checks in the prototype. Book club has no app unit-test
  script yet (only CDK tests under `infrastructure/`); do **not** add a new test runner in this story. Rely on
  `lint` / `check` / `build`, smoke, and external-link checks.

**Live site patterns to mirror:**

- `src/pages/conversations.astro` — `BaseLayout` title/description, `Nav homeAnchors={false}`, section header + intro,
  back link (`← Back to the home page`), page-local styles.
- `src/components/Nav.astro` — add `Resources` → `/resources` (see Questions for placement).
- `scripts/smoke-test/check-pages.ts` — `PAGES` is `['/', '/conversations']`; extend with `/resources` and a content
  marker + back-link check modeled on `checkConversationsPageContent`.
- `docs/external-links.md` — new visitor URL after `### Of Interest` (or a `### Resources` subsection there). Update
  the crawl note so `resources/index.html` is part of the collected set. SPC Press PDF is already listed under Current
  book from sc-639; if `/resources` also links it, keep one URL row and name each page/anchor.

**Book ids:** `resourceBooks` in the prototype already matches `src/content/chronology.ts` ids (`demings-journey`,
`leaders-handbook`, …). Prefer deriving display titles from `resourceBooks` (or chronology) rather than hard-coding
strings in the page.

**Current book:** `CurrentBook.astro` already has a short Additional Resources list (Germ Theory → SPC Press). Leave
it alone. Catalog may still include that entry so the Resources page and later sc-634 share one source.

**Styles:** Prefer page-local styles on `resources.astro` (like conversations) or a small `src/styles/resources.css` if
the list needs shared rules. Stay within the existing cream / Fraunces / JetBrains Mono look; do not invent a new
visual system.

## Questions

1. **Descriptions** — Decided: ship the prototype descriptions as they are, but **not in Segment 1**. Segment 1
   ports the catalog with empty descriptions and ships the Resources page/nav so the list can be reviewed on **dev**
   before that commit. Segment 2 fills the prototype description text, reviews on **dev**, then commits. Adjust
   wording locally after that review if needed before the Segment 2 push.
2. **Topics** — Decided: keep the seven prototype topics (Leadership & culture, Profound Knowledge, Systems & flow,
   Improvement & PDSA, Measurement & variation, Teams & design, Thinking & learning) and each resource's book
   pairings as in the prototype.
3. **Unavailable entries** — Decided by acceptance criteria: show entries without a permitted PDF as
   `Not yet available` (prototype behavior). Do not hide them.
4. **Germ Theory and non-Sergent sources** — Decided (updated in Segment 1 review): include
   `germ-theory-of-management` in the catalog with its permitted SPC Press PDF. Intro **Sources** links The Sergent
   Results Group and **SPC Press & Dr. Donald J. Wheeler** (both to their sites). Germ Theory shows `By Myron Tribus`
   and `PDF hosted by SPC Press & Dr. Donald J. Wheeler` (same host URL as Sources). Leave the current-book Germ
   Theory block from sc-639 as it was (title link + Myron Tribus attribution).
5. **Nav placement** — Decided: put `Resources` immediately after `Conversations`.
6. **Related books on each row** — Decided: until sc-631, render related book titles as plain text (no filter
   links).

## Implementation Checklist

### Segment 1 — Catalog, Resources page, nav, smoke, and external links (`profound-book-club`)

Independently shippable visitor surface. **Descriptions stay empty** until Segment 2 (question 1). Review the list
structure on **dev** before this commit.

- [x] Questions 1–6 are decided in this doc.
- [x] Add `src/content/resources.ts`: types (`Resource`, `ResourceFile`), `attributionUrl`, `resourceBooks` aligned with
      chronology ids, topics, the Sergent `groups` catalog (prototype pairings), Germ Theory (Tribus; SPC Press host),
      `permittedFiles` (https URLs only — no Lovable prefix), and `filterResources` for later stories. Set each
      `description` to `''` for now.
- [x] Keep file lists empty for Sergent rows until sc-633. Only emit a file link when `permitted` is true and `url` is
      non-empty.
- [x] Add `src/pages/resources.astro` modeled on `conversations.astro`: own title and description (prototype meta is a
      fine default), intro Source line to SPC Press / Germ Theory PDF (question 4), full list including Germ Theory
      (Tribus), Sergent credit on row attributions, related books as plain text per question 6, `Not yet available`
      when `permittedFiles` is empty, back link to `/`. Do not render empty description paragraphs. Styles live in
      `src/styles/resources.css`.
- [x] Add `Resources` to `Nav.astro` per question 5.
- [x] Extend `scripts/smoke-test/check-pages.ts` so `/resources` is fetched and asserts a page marker plus the back
      link (same shape as conversations).
- [x] Update `docs/external-links.md`: record sergentresults.com (and any other new visitor URLs this segment renders);
      note `/resources` in the crawl intro; keep the SPC Press PDF listed once if it appears on both `/` and
      `/resources`.
- [x] `pnpm run lint`, `pnpm run format:check`, `pnpm run check`, `pnpm run build`, and
      `pnpm run check-external-links`.
- [x] Deploy content to dev (`source scripts/pro-dev.sh`, then `./scripts/deploy-content-dev.sh`). Spot-check
      `https://dev.profound-book-club.org/resources`: intro credit, full list (Sergent descriptions still empty;
      Germ Theory has its description), unavailable copy, nav item, back link, and any permitted PDF. Confirm before
      commit.
- [x] Commit and push to `main`: `[sc-630] Add the resource catalog and Resources page`. No `[skip ci]`.
- [x] That pipeline is green through Production before Segment 2.

### Segment 2 — Resource descriptions (`profound-book-club`)

Fill per-resource description text so it can be reviewed on **dev** before this segment's commit (question 1).

- [x] Fill `description` fields in `src/content/resources.ts` (one per title). Render description paragraphs on
      `/resources` when non-empty. Remove the editorial intro note.
- [x] `pnpm run lint`, `pnpm run format:check`, `pnpm run check`, and `pnpm run build`.
- [x] Deploy content to dev. **Review every resource description** on
      `https://dev.profound-book-club.org/resources`; edit locally if needed, redeploy, and confirm before commit.
- [x] Commit and push to `main`: `[sc-630] Add resource catalog descriptions`. No `[skip ci]`.
- [x] That pipeline is green through Production. Spot-check `https://profound-book-club.org/resources`.

### Final

- [x] Segment 2's pipeline run is green. Dev was checked before each segment's push.
- [x] No new application unit-test suite. Build, smoke (`/resources`), and external-link check cover this story. CDK
      snapshots are untouched.
- [x] Long files: if `resources.astro` or a new resources stylesheet exceeds ~200 lines and is hard to follow, split in
      its own segment, push, and wait for that pipeline. Leave compact page-local styles alone.
- [x] Story-kickoff alignment: questions answered; Segment 1 ships without descriptions; Segment 2 adds them after
      review.

## Notes

- Stories 1 → 2 → 3 need no hosted PDFs. Empty `files: []` on Sergent rows is expected until sc-633 and permission to
  publish.
- sc-639 already linked Germ Theory from the current book; this story must not remove that block.
- Prefer single quotes and the repo's TypeScript/Astro conventions when porting from the prototype (which uses double
  quotes).
- Review gates (question 1): Segment 1 ships the page with empty descriptions and is reviewed on
  `https://dev.profound-book-club.org/resources` before commit. Segment 2 adds prototype description text, reviews on
  the same URL, then commits.
- **Catalog scope (dev review):** Ship only resources paired with `leaders-handbook` (12 Sergent titles + Germ Theory),
  not the full prototype list. `resourceBooks` still covers chronology ids for related-book titles.
