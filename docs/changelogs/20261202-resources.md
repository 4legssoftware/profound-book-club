# Resources — epic summary

**Epic:** [epic 629](https://app.shortcut.com/4legssoftware/epic/629) — Resources, companion documents for the books we
read. Stories [sc-630](https://app.shortcut.com/4legssoftware/story/630),
[sc-631](https://app.shortcut.com/4legssoftware/story/631),
[sc-632](https://app.shortcut.com/4legssoftware/story/632),
[sc-633](https://app.shortcut.com/4legssoftware/story/633),
[sc-634](https://app.shortcut.com/4legssoftware/story/634),
[sc-639](https://app.shortcut.com/4legssoftware/story/639), and the first kit
[sc-678](https://app.shortcut.com/4legssoftware/story/678). Platform wrapped up 2026-12-02.

Dennis Sergent's companion documents now have a home on profound-book-club.org. Visitors can search
[`/resources`](https://profound-book-club.org/resources) by title, book, and topic and open each document as a PDF in
the browser. The current book lists its own documents on the home page, and chronology rows link to the Resources page
filtered to that book. The Leader's Handbook kit (12 Sergent titles plus Myron Tribus's *The Germ Theory of
Management*) is fully live. The remaining kits are not.

## What shipped

**Catalog and page (sc-630).** `src/content/resources.ts` is a typed static catalog with topics, related book ids that
match the chronology, and a `permitted` flag per file. `/resources` lists every row with its description, credits
Dennis Sergent / The Sergent Results Group and SPC Press, and shows `Not yet available` when a row has no permitted
PDF. `Resources` sits in the nav after `Conversations`.

**Search and filter (sc-631).** A search box, book and topic selects, a reset control, and a live result count. State
lives in `?book=&topic=&q=`, so a filtered view can be shared. Related books on a row apply that book's filter. With
JavaScript off the full list still renders. This story also added the repo's first app unit tests (`pnpm test`, the
`filterResources` cases) and a parallel `unit-test` CI job.

**Chronology links (sc-632).** A `See resources` pill on rows whose book has at least one resource, to
`/resources?book={id}`. Four rows have it today: The Leader's Handbook, The New Economics, Win-Win, and Out of the
Crisis.

**PDF hosting (sc-633).** PDFs live in the website bucket under `resource-files/` and are served at
`/resource-files/{catalog-id}.pdf` by the existing distribution through OAC, with `application/pdf`,
`Content-Disposition: inline`, and `nosniff`. All three content syncs exclude that prefix so a deploy cannot delete the
files. `scripts/resource-pdfs.sh` publishes, lists, and deletes per environment, and smoke checks one PDF on stage and
prod. All 12 Sergent titles for The Leader's Handbook were published here.

**Current-book block (sc-634).** `Additional Resources` on the home page comes from the catalog filtered by the
chronology's `current` row. Titles with a hosted PDF open it in a new tab. The block ends with `Browse resources →` and
a Sources line, and hides when the current book has no resources. This replaced the hard-coded Germ Theory list from
sc-639.

**Rotation content (sc-639).** *Signals & Levers* (Hendrickson and Tosi) is announced as next, starting 2027-01-08. The
current book runs one more week (Dec 11) reading Tribus's *The Germ Theory of Management*, linked from SPC Press.

## Decisions worth knowing

The reasoning for these is in [ADR-003](../adrs/adr-003-resource-catalog-and-pdf-hosting.md):

- **Same website bucket, `resource-files/` prefix, excluded from the `--delete` sync.** Not a separate bucket and not
  `public/` in git.
- **PDFs are published by a local script, not the pipeline.** The files are not in git. Upload to stage and prod before
  the commit that links them.
- **The current book is resolved from the chronology `current` row,** so rotation needs no resource edit.
- **Descriptions started as editorial text** from the prototype, reviewed on dev. Dennis reviewed the live page on
  2026-12-04 and asked for no changes.
- **Permission is a blanket yes** from Dennis and The Sergent Results Group to share their documents publicly.
- **Germ Theory stays on SPC Press.** It is linked, not copied.

## Scope, honestly

- **Reduced:** the catalog is 13 rows, not the ~80 in the objective. By decision, each book's kit ships on its own and
  The Leader's Handbook went first.
- **Pulled forward:** sc-633 published the 12 Sergent files itself, so sc-678 closed as verification.
- **Added:** the unit-test runner and CI job, the upload script and runbook, and a second CloudFront behavior and
  response headers policy.
- **Not done:** the 17 other kit stories (sc-695 through sc-843) are unscheduled and not attached to this epic in
  Shortcut. Each needs the same steps: permission recorded, metadata stripped, files published, catalog rows linked.

## Follow-ups

Drafted, none yet in Shortcut:

- [resource-pdf-backup.md](../other-features/resource-pdf-backup.md) — the originals live on one machine, the buckets are
  not versioned, and dev and stage are destroyed with their stacks.
- [resource-pdf-link-check.md](../other-features/resource-pdf-link-check.md) — a script that checks every linked PDF
  is hosted and every hosted PDF is linked. Smoke covers one file.
- [resource-catalog-growth.md](../other-features/resource-catalog-growth.md) — catalog and stylesheet size at ~80 rows,
  HTML size, and manual metadata stripping. Decide before the second kit.
- [resource-latent-path-checks.md](../other-features/resource-latent-path-checks.md) — the two-pill chronology row and
  the empty current-book block have never rendered. The second runs at the *Signals & Levers* rotation.
- Have Dennis review each later kit's descriptions, topics, and book pairings, as he did for the first.

## Retained references

- [ADR-003: resource catalog and PDF hosting](../adrs/adr-003-resource-catalog-and-pdf-hosting.md)
- [Resource PDFs runbook](../runbooks/resource-pdfs-runbook.md) — publish order, `publish`, `list`, `delete`
- [Content conventions](../content-conventions.md) — chronology and resource pills, current-book resources
- [External links](../external-links.md) — visitor-facing URLs including sergentresults.com and SPC Press
- [Book rotation runbook](../runbooks/book-rotation-runbook.md)
