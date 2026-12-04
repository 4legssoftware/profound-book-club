# Resource PDFs runbook

How to publish, list, and remove companion PDFs on the website bucket. Objects live under `resource-files/` and are
served at `/resource-files/{catalog-id}.pdf`. They are not in git, and the pipeline does not upload them. Site deploys
sync `dist/` with `--delete` and exclude `resource-files/*`, so a content deploy leaves this prefix alone.

Keep local copies in `resource-pdfs/` at the repo root. That directory is gitignored. Name each file
`{catalog-id}.pdf`. Strip author and comment metadata before copying a file in. This script does not strip metadata.
`publish` uploads only `*.pdf`.

The caller sets `AWS_PROFILE` on the command. The script exits when that variable is unset, and it does not choose a
profile.

- dev: `profound-book-club-dev`
- stage: `profound-book-club-stage`
- prod: `profound-book-club-prod`

Why this layout, and what it costs, is in [ADR-003](../adrs/adr-003-resource-catalog-and-pdf-hosting.md).

## Order of operations for a new PDF

The smoke test fetches one hosted PDF on stage and prod after every deploy, and a deploy that links a missing object
sends visitors to the site 404. Do these in order:

1. Strip author and comment metadata, then copy the file to `resource-pdfs/{catalog-id}.pdf`.
2. `publish` to dev. `curl -I https://dev.profound-book-club.org/resource-files/{catalog-id}.pdf` and confirm 200,
   `application/pdf`, `Content-Disposition: inline`, and `nosniff`. Open it in a browser tab.
3. `publish` to stage and to prod with the same folder. Confirm the same headers on one file per host.
4. In the same change, set the row's `files` to
   `{ format: 'PDF', url: '/resource-files/{catalog-id}.pdf', permitted: true }`. Deploy content to dev and click
   `Open PDF` on `/resources`.
5. Commit and push to `main`. After the pipeline is green, spot-check `Open PDF` on prod.

Publishing to an environment after the commit is pushed leaves stage or prod linking a file that is not there yet.

`list` shows what is published, but nothing yet compares it with the catalog. After a publish or a delete, read the
`list` output against the rows that have a `files` entry. A script to automate that is drafted in
[resource-pdf-link-check.md](../other-features/resource-pdf-link-check.md).

## Publish

```bash
AWS_PROFILE=profound-book-club-dev ./scripts/resource-pdfs.sh publish
AWS_PROFILE=profound-book-club-stage ./scripts/resource-pdfs.sh publish
AWS_PROFILE=profound-book-club-prod ./scripts/resource-pdfs.sh publish
```

`publish` syncs `resource-pdfs/*.pdf` to `s3://<bucket>/resource-files/` without `--delete`. It sets
`Content-Type: application/pdf` and `Content-Disposition: inline`, then invalidates `/resource-files/*`. It fails when
`resource-pdfs/` is missing or has no PDFs. A partial local folder does not remove PDFs that are already published.

## List

```bash
AWS_PROFILE=profound-book-club-dev ./scripts/resource-pdfs.sh list
AWS_PROFILE=profound-book-club-stage ./scripts/resource-pdfs.sh list
AWS_PROFILE=profound-book-club-prod ./scripts/resource-pdfs.sh list
```

`list` prints the keys under `resource-files/`.

## Delete

Delete is one catalog id at a time. There is no prefix delete.

```bash
AWS_PROFILE=profound-book-club-dev ./scripts/resource-pdfs.sh delete abandon-performance-appraisals
AWS_PROFILE=profound-book-club-stage ./scripts/resource-pdfs.sh delete abandon-performance-appraisals
AWS_PROFILE=profound-book-club-prod ./scripts/resource-pdfs.sh delete abandon-performance-appraisals
```

`delete <catalog-id>` removes only `resource-files/<catalog-id>.pdf` and invalidates that path. A missing id, an extra
argument, or an id that contains a slash is rejected.

A title the catalog still links keeps `Open PDF` on `/resources`, and the visitor gets the site 404. Clear that row's
`files` entry in the same change.
