# List the current book's resources with direct PDF links [sc-634]

**Shortcut:** [sc-634](https://app.shortcut.com/4legssoftware/story/634)

**Related epic:** [Resources — companion documents for the books we read](e629-resources.md)
([epic 629](https://app.shortcut.com/4legssoftware/epic/629)). This is Story 5: replace the hard-coded current-book
Additional Resources list (from [sc-639](sc-639-signals-and-levers.md)) with a catalog-driven block that links
permitted titles straight to their PDFs. It inherits the epic's intent that the current book lists its companions and
opens PDFs in a new tab (unlike the prototype, which sent every title to `/resources`). Depends on the catalog
([sc-630](sc-630-resource-catalog-and-page.md)), `?book=` filters ([sc-631](sc-631-search-and-filter-resources.md)), and
hosted/permitted files ([sc-633](sc-633-host-resource-pdfs.md)) — all done. Does **not** take on chronology pills
([sc-632](sc-632-link-chronology-to-resources.md), done) or per-book kits ([sc-678](https://app.shortcut.com/4legssoftware/story/678)+).

## Summary

Add the `Additional Resources` block on the home current-book section from the shared catalog. Credit Dennis Sergent /
The Sergent Results Group with a link to sergentresults.com. Titles with a permitted PDF open the PDF in a new tab;
titles without one go to that entry on `/resources`. End with `Browse resources →` to
`/resources?book={current book id}`. Hide the block when the current book has no catalog resources. Rotation only needs
the catalog (and the usual chronology `current` flip) — no parallel resource list on `currentBook`.

## Acceptance Criteria

- [x] The current-book section shows `Additional Resources`, crediting Dennis Sergent / The Sergent Results Group with a
      link to sergentresults.com
- [x] It lists every catalog resource related to the current book
- [x] A title with a permitted PDF links straight to the PDF and opens it in a new tab
- [x] A title without one links to its entry on the Resources page
- [x] The block ends with `Browse resources →`, linking to `/resources?book={current book id}`
- [x] When the current book has no resources, the block is hidden
- [x] The block follows the current book through rotation, with no extra editing beyond the catalog

## Scope

**In:** catalog-driven Additional Resources on `CurrentBook.astro` (and styles); remove the sc-639
`currentBook.resources` / `BookResource` hard-coded list; conventions note; external-links inventory if home-page
anchors change.

**Out:** PDF hosting and `Open PDF` on `/resources` (sc-633), chronology pills (sc-632), filter implementation
(sc-631), kit content beyond what the catalog already has, Week 8 schedule URL changes. No CDK and no `4ls-org`.

## Split recommendation

One story is enough. The epic already sized Story 5 as this home-page block alone. One repo, one component surface;
segments below keep the commit reviewable without a second Shortcut ticket.

## Related implementation

Repo: `profound-book-club` only.

**Already in place**

- Catalog: `src/content/resources.ts` — `resources`, `permittedFiles`, `filterResources`, `resourceSources`,
  `attributionUrl`. Leader's Handbook kit: 12 Sergent rows with `/resource-files/{id}.pdf` (`permitted: true`) plus
  Germ Theory on the SPC Press URL. `filterResources(resources, { book })` is the same filter sc-631 uses.
- Home block today: `CurrentBook.astro` renders `currentBook.resources` (one Germ Theory row from sc-639) with
  per-row attribution. Styles in `src/styles/current-book.css` (`.current-resources*`, ~289 lines total file).
- `currentBook.ts` has no catalog book id — only title/author/schedule plus the hard-coded `resources` array and
  `BookResource` type. Chronology already has exactly one `current: true` row (`leaders-handbook`); conventions say
  its title matches the current book.
- `/resources?book={id}` is live (sc-631). Chronology `Browse`-style deep links already use that pattern (sc-632).
- Resource rows use `data-resource-id={resource.id}` — no hash anchors for a single entry.
- Smoke fetches `/`; no assertion yet that Additional Resources markup is present. Own-host `/resource-files/…` URLs
  stay out of `docs/external-links.md`. SPC Press PDF and sergentresults.com are already inventoried.

**Prototype (`profound-conversations`) — layout reference, not PDF behavior**

- `src/routes/index.tsx` `CurrentSection`: `bookResources = resources.filter(… bookIds.includes(cb.resourceBookId))`.
  Label, companion blurb, list (PDF → `file.url` new tab; else `Link` to `/resources` with
  `search={{ book, topic: '', q: resource.title }}`), `Browse resources →` with `book` only, then Sources from
  `resourceSources`.
- This epic **differs** on purpose: permitted titles link **straight to the PDF**, not to `/resources`.
- Prototype `currentBook` carries `resourceBookId: 'leaders-handbook'`. Prefer deriving the id from the chronology
  `current` row so rotation does not add a third field (see Questions).

**Styles**

- Keep the existing cream / Fraunces / JetBrains Mono look. Port useful prototype rules (companion text, browse link,
  Sources line) into `current-book.css` only as needed. If the stylesheet goes past ~200 lines and gets hard to
  follow, split in its own segment after the functional commit.

## Questions

1. **Credit vs Sources line** — Decided: Sources line only, matching the prototype / `/resources` (and the kickoff
   screenshot): `Sources:` with linked The Sergent Results Group · SPC Press & Dr. Donald J. Wheeler from
   `resourceSources`. That covers the AC credit to Sergent Results Group via sergentresults.com. No separate Dennis
   credit sentence.
2. **Unavailable-title deep link** — Decided: prototype behavior —
   `/resources?book={currentId}&q={encodeURIComponent(resource.title)}` (no hash; rows have `data-resource-id` only).
   Today every `leaders-handbook` title has a permitted PDF, so this path is latent until a thinner kit is current.
3. **Binding current book → catalog** — Decided: resolve `currentBookId` from
   `chronology.find((b) => b.current)?.id` (fail closed / hide block if missing). Do **not** add `resourceBookId` on
   `currentBook` — rotation already flips chronology `current`, which satisfies “no extra editing beyond the catalog.”
4. **Per-row attribution** — Decided: titles only. Author/host credit lives on `/resources` and in the block Sources
   line. Drop the sc-639 per-row `— Myron Tribus` (and any similar) attribution under list items.
5. **Companion intro blurb** — Decided: include the prototype blurb under the label — “Companion presentations,
   tools, and selected readings, handy to read alongside this selection.” (kickoff screenshot). No Dennis credit in
   the blurb; Sources line handles attribution.
6. **Empty-block verify** — Decided: skip the local empty-hide probe for this story. Ship the conditional (hide when
   the filtered list is empty); defer observing the empty state until a future current book has no catalog resources
   (next book's schedule / rotation). On **dev**, verify only the populated Leader's Handbook path.

## Implementation Checklist

### Segment 1 — Catalog-driven Additional Resources on the current book (`profound-book-club`)

Independently shippable visitor surface. Hosting and `?book=` already work.

- [x] Questions 1–6 are decided in this doc.
- [x] In `CurrentBook.astro`, import the catalog helpers (`resources` / `filterResources` / `permittedFiles`, plus
      credit/Sources exports as decided). Resolve the current book id per question 3. Build the related list with
      `filterResources(resources, { book: currentBookId })` (or equivalent).
- [x] Replace the `currentBook.resources` block: show `Additional Resources` only when the list is non-empty. Under the
      label, the companion blurb (question 5). For each resource, if `permittedFiles(resource)[0]` exists, link the
      title to that URL with `target="_blank"` and `rel="noopener noreferrer"`; otherwise link to
      `/resources?book={currentBookId}&q={title}` (question 2). Titles only — no per-row attribution (question 4). End
      with `Browse resources →` → `/resources?book={currentBookId}`, then the Sources line from `resourceSources`
      (question 1).
- [x] Remove `resources`, `BookResource`, and the Germ Theory-only list from `currentBook.ts`. Keep the Week 8 schedule
      `url` pointing at the SPC Press PDF (schedule is out of scope).
- [x] Styles: browse link + Sources (and blurb if kept) in `current-book.css`; stay within the existing visual system.
- [x] Update `docs/content-conventions.md`: Additional Resources comes from `resources.ts` filtered by the chronology
      `current` id; no parallel list on `currentBook`.
- [x] Update `docs/external-links.md`: home-page credit/Sources anchors for sergentresults.com / spcpress.com as needed;
      keep one SPC Press PDF row and name each home / resources label. Own-host `/resource-files/…` stay excluded.
- [x] `pnpm run lint`, `pnpm run format:check`, `pnpm run check`, `pnpm test`, `pnpm run build`, then
      `pnpm run check-external-links`.
- [x] Deploy content to dev (`source scripts/pro-dev.sh`, then `./scripts/deploy-content-dev.sh`).
- [x] **Verify (dev):**
      1. Open `https://dev.profound-book-club.org/#current`. Confirm Additional Resources lists every
         `leaders-handbook` catalog title (12 Sergent + Germ Theory), sorted like `/resources`, with the companion
         blurb, Browse link, and Sources line.
      2. Click a Sergent title → opens `/resource-files/{id}.pdf` in a new tab (inline PDF). Click Germ Theory → SPC
         Press PDF in a new tab.
      3. Confirm Sources links: The Sergent Results Group → `https://www.sergentresults.com/`; SPC Press →
         `https://www.spcpress.com/`.
      4. Click `Browse resources →` → `https://dev.profound-book-club.org/resources?book=leaders-handbook` with that
         book filtered.
      Empty hide deferred (question 6). Record results in this doc when ticking.
      Recorded: 13 titles on `#current` (12 `/resource-files/…` + Germ Theory SPC Press); blurb, Browse →
      `?book=leaders-handbook`, Sources both linked; `curl -I` on
      `/resource-files/abandon-performance-appraisals.pdf` → 200, `application/pdf`, `inline`, `nosniff`.
- [x] Commit and push to `main`: `[sc-634] List current-book resources with direct PDF links`. No `[skip ci]`.
      (`e16117e`)
- [x] That pipeline is green through Production. Spot-check `#current` and `Browse resources →` on
      `https://profound-book-club.org/`.
      Pipeline: [Main success](https://github.com/4legssoftware/profound-book-club/actions/runs/46975100522).
      Prod: 12 hosted PDF titles + Germ Theory, Browse → `?book=leaders-handbook`, Sources both present.

### Final

- [x] Segment 1's pipeline run is green (`e16117e`, Main success). Dev was checked before the push; prod spot-check
      done.
- [x] Coverage: no new unit tests required (catalog helpers already covered; markup is Astro). Build, external-links,
      and smoke cover `/`. No CDK change.
- [x] Long files: `current-book.css` is 339 lines (cover card + schedule + Additional Resources in one page
      stylesheet) — cohesive enough to leave; `CurrentBook.astro` is 114.
- [x] Story-kickoff alignment: questions answered before coding; one shippable segment; Final assumes the push already
      happened.

## Notes

- Stories 1 → 4 are done; this story is the last platform story before kits are only content work. sc-678 still tracks
  Leader's Handbook kit readiness on prod.
- As kits add `bookIds`, a future current book picks up its list automatically when chronology `current` moves — that
  is the rotation promise in the AC.
- Week 8 schedule label can keep linking Germ Theory on SPC Press independently of this block.
