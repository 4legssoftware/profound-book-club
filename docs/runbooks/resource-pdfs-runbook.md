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
