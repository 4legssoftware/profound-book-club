# The resource catalog and page stay easy to maintain as every book's kit lands

**Shortcut:** not created yet

**Background:** [`../changelogs/20261202-resources.md`](../changelogs/20261202-resources.md) and
[ADR-003](../adrs/adr-003-resource-catalog-and-pdf-hosting.md)

## Summary

As the site maintainer, I want the catalog, the Resources page, and the PDF preparation to stay manageable when about
80 resources are published, so that adding the next book's kit is a small edit and not a refactor.

The catalog shipped with one book's kit: 12 Sergent titles plus Germ Theory. Even so, the code that holds it is already
sizeable:

- [`resources.ts`](../../src/content/resources.ts) is 225 lines for 13 rows, with the filter helpers and the
  topic and book tables in the same module.
- [`resources.css`](../../src/styles/resources.css) is 326 lines for one page stylesheet.
- [`resources.astro`](../../src/pages/resources.astro) renders every row into the HTML, which is how JavaScript-off
  still lists everything.
- Metadata stripping, the one step that protects Dennis's documents from carrying author or comment data, is manual and
  outside CI.

Adding the other 17 kits at the same density puts `resources.ts` past 600 lines and the static HTML past 80 rows.

## Acceptance Criteria

- [ ] A decision is recorded on whether to split the catalog by book (for example one file per kit) or keep one module
- [ ] If split, the `resources.ts` exports (`resources`, `permittedFiles`, `filterResources`, topics, books) and every
  importer keep working, and the existing unit tests still pass
- [ ] `resources.css` is split or confirmed as still readable, with the reason noted
- [ ] The size of `dist/resources/index.html` with a full catalog is measured, and a limit is chosen above which rows
  must be paged or fetched
- [ ] Metadata stripping is either checked by a script before `publish` or confirmed as a runbook step that is worth
  keeping manual, with the tool named

## Scope

**In:** catalog layout, stylesheet layout, HTML size, and the metadata step.

**Out:** changing the filter behavior, new filters, and publishing any kit.

## Questions

1. **Split by book?** Many resources pair with two or three books (for example Abandon Performance Appraisals sits on
   Leader's Handbook and New Economics), so a per-book file would need a shared home for paired titles. A per-kit file
   plus a registry may be clearer than a single list.
2. **Is static HTML at 80 rows fine?** Each row has a title, description, topics, and related books. Measure
   before building pagination.
3. **Metadata check.** Candidates are `exiftool` or `qpdf` in a local pre-publish check of `resource-pdfs/`. Decide
   whether `resource-pdfs.sh publish` should refuse to upload a file that still has an Author or Comments field.

## Implementation Checklist

## Notes

- Do the split before the second kit, not after, so the move is a rename and not a rewrite of live data.
- The unit tests in `src/content/resources.test.ts` import from `resources.ts`. Keep that import path stable or update
  the `test` script glob in `package.json`.
