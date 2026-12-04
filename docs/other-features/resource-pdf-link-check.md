# A script confirms every linked resource PDF is hosted, and every hosted PDF is linked

**Shortcut:** not created yet

**Background:** [`../changelogs/20261202-resources.md`](../changelogs/20261202-resources.md),
[ADR-003](../adrs/adr-003-resource-catalog-and-pdf-hosting.md), and the
[resource PDFs runbook](../runbooks/resource-pdfs-runbook.md)

## Summary

As the site maintainer, I want a script that compares the catalog with what is published, so that a visitor never
reaches the site 404 from `Open PDF`, and a hosted file nobody links is noticed.

A catalog row's `files` entry in [`resources.ts`](../../src/content/resources.ts) and the object in
`resource-files/` are joined only by the catalog id. They are changed in different steps, in different tools, per
environment. The smoke test fetches one PDF
([`check-pages.ts`](../../scripts/smoke-test/check-pages.ts)), so a missing file for any of the others passes the
pipeline. The runbook asks the publisher to compare `list` output with the catalog by eye.

## Acceptance Criteria

- [ ] A script lists every permitted `/resource-files/{id}.pdf` URL from the catalog and requests each one on the target
  origin. It fails when any response is not 200 with `Content-Type` containing `application/pdf`
- [ ] The script reports hosted objects that no catalog row links, as a warning that does not fail the check
- [ ] The script exits non-zero and names every missing id, not just the first
- [ ] It runs against dev, stage, and prod origins, and does not need AWS credentials for the HTTP part
- [ ] A deliberately removed dev PDF is reported, and the fixture is restored afterward
- [ ] The runbook's order of operations calls the script instead of reading `list` by eye

## Scope

**In:** the check script, its npm script, runbook update, and wiring it into the existing stage and prod smoke jobs if
the run time is small.

**Out:** checking off-site PDF links (SPC Press and other hosts are covered by
[external-links.md](../external-links.md)), PDF content checks, and changing how files are published.

## Questions

1. **Smoke test or separate script?** The smoke test is HTTP-only and fast. One request per hosted file grows with every
   kit (about 80 eventually). Either add it to `smoke-test` with a small concurrency limit, or keep it a separate
   `pnpm run check-resource-pdfs` that the publisher runs and CI runs after deploy.
2. **How are orphans found?** An HTTP check cannot list a bucket. Orphans need `resource-pdfs.sh list` (AWS
   credentials) or a catalog-driven manifest. Decide whether the orphan warning is worth requiring credentials, or only
   done when the publisher runs the script locally.
3. **Source of the catalog ids.** Import `resources` and `permittedFiles` from `src/content/resources.ts` through
   `tsx`, like the existing unit tests, so the check cannot disagree with the page.

## Implementation Checklist

## Notes

- `permittedFiles` already limits a file to `PDF` with an `https://` URL or `/resource-files/{id}.pdf`. Only the second
  form belongs in this check.
- A removed hosted file that the catalog still links is called out in the runbook's Delete section. This check turns
  that note into a failing step.
