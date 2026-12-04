# ADR: Resource catalog and PDF hosting for The Profound Book Club

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decider:** Rob Park
- **Epic:** [epic 629](https://app.shortcut.com/4legssoftware/epic/629) — Resources
  ([`../changelogs/20261202-resources.md`](../changelogs/20261202-resources.md))
- **Stories:** [sc-630](https://app.shortcut.com/4legssoftware/story/630) catalog and page,
  [sc-633](https://app.shortcut.com/4legssoftware/story/633) PDF hosting,
  [sc-634](https://app.shortcut.com/4legssoftware/story/634) current-book block,
  [sc-678](https://app.shortcut.com/4legssoftware/story/678) Leader's Handbook kit

## Context

Dennis Sergent (The Sergent Results Group) has given the club a blanket yes to share his companion documents publicly.
The site needed a searchable home for them and a way to serve the PDFs.

Constraints and forces:

- The site is static Astro on S3 and CloudFront with no backend. The application deploy runs
  `aws s3 sync dist/ … --delete`, so anything in the website bucket that is not in `dist/` is deleted.
- The PDFs are many binaries (about 80 are planned) that arrive as PDF and are not edited in this repo.
- The files are public. No sign-in, no signed URL, no embedded viewer.
- Books are published one kit at a time, and the kit's PDFs should be live before the page links them.
- Book rotation already flips a `current` flag in the chronology. Resources should not add a second place to edit.

## Decision

### Where the PDFs live

Files go in the **existing website bucket under `resource-files/`**, served at `/resource-files/{catalog-id}.pdf`
through the existing CloudFront distribution and its single OAC origin. A second cache behavior for that path carries a
second response headers policy: the same security headers as the default policy plus `Content-Disposition: inline`.
`Content-Type: application/pdf` comes from object metadata set at upload.

The three content syncs (`scripts/deploy-content-dev.sh` and the stage and prod steps in `main.yml`) pass
`--exclude 'resource-files/*'`, so a deploy leaves the prefix alone.

Rejected:

- **A separate bucket per environment** with its own origin. More infrastructure and a second OAC grant for no gain over
  a prefix.
- **PDFs committed under `public/`.** Simpler and versioned with the site, but it puts about 80 binaries in git and
  every PDF change becomes a site deploy.

### How the PDFs are published

One local script, `scripts/resource-pdfs.sh`, with `publish`, `list`, and `delete <catalog-id>`. The caller sets
`AWS_PROFILE` for dev, stage, or prod. The pipeline does not upload PDFs, because the files are not in git and a
workflow step would have nothing to sync. `publish` never uses `--delete`, so a partial local folder cannot wipe
published files. Delete is one id at a time.

Metadata stripping (author, comments) happens before the file is copied into the local `resource-pdfs/` folder. The
script does not strip metadata.

Operational consequence: files must be in stage and prod before the commit that links them is pushed, because smoke
checks one PDF on both. See the [runbook](../runbooks/resource-pdfs-runbook.md).

### How the current book finds its resources

The home page's `Additional Resources` block is `resources.ts` filtered by the id of the chronology row with
`current: true`. `currentBook.ts` carries no resource list and no book id. Rotating books needs the usual chronology
flip and the catalog, nothing else. Titles with a permitted PDF link straight to it in a new tab, and a title without one
links to `/resources?book={id}&q={title}`. If no row is current or the filter is empty, the block is hidden.

### Descriptions

Resource descriptions ship as the prototype's editorial text, inferred from the titles, and were reviewed by Rob on dev
before each push. Dennis reviewed the live page on 2026-12-04 and asked for no changes to the descriptions, credit,
topics, book pairings, or PDFs. Later kits add new descriptions that need the same review.

## Consequences

**Positive**

- No new bucket, origin, or DNS record. One CDK behavior and one headers policy.
- Content deploys are safe from deleting the PDFs, and replacing a file keeps the same URL.
- Rotation and kit publishing are catalog edits plus one script run.

**Negative / costs we accept**

- The originals exist only in the gitignored `resource-pdfs/` folder on the publisher's machine and in the buckets. The
  buckets are not versioned, and dev and stage are destroyed with their stacks. See
  [resource-pdf-backup.md](../other-features/resource-pdf-backup.md).
- The catalog's `files` entry and the S3 object are linked by hand. A mismatch gives a visitor the site 404. See
  [resource-pdf-link-check.md](../other-features/resource-pdf-link-check.md).
- Publishing is a manual step per environment and is easy to do in the wrong order.
- A content deploy that forgets the exclude deletes every hosted PDF. All three syncs must keep it.

## Revisit triggers

- More than one person publishes PDFs, or the originals need a shared home. Move the source of truth out of one machine.
- A PDF needs access control, or more than a few hundred files are hosted. Reconsider a separate bucket or a
  catalog-generated manifest.
- The pipeline gains a place to hold the source files, which would allow publishing from CI.
