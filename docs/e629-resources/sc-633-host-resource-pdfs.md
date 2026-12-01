# Host the resource PDFs and link them from the Resources page [sc-633]

**Shortcut:** [sc-633](https://app.shortcut.com/4legssoftware/story/633)

**Related epic:** [Resources — companion documents for the books we read](e629-resources.md)
([epic 629](https://app.shortcut.com/4legssoftware/epic/629)). This is Story 4: a public PDF home on the existing
CloudFront distribution, a repeatable upload, and `Open PDF` on `/resources` when a file is permitted. It inherits the
epic's delivery decisions (PDF only, no sign-in, no signed URL, no PDF.js). It does **not** take on the current-book
block ([sc-634](https://app.shortcut.com/4legssoftware/story/634)) or a full book kit. Publishing the rest of *The
Leader's Handbook* titles is [sc-678](https://app.shortcut.com/4legssoftware/story/678), which waits on this hosting
path.

## Summary

Serve permitted resource PDFs over HTTPS from S3 through the existing distribution, with `Content-Type:
application/pdf`, `Content-Disposition: inline`, and `X-Content-Type-Options: nosniff`. Link each permitted file from
the Resources page. Keep those objects out of `aws s3 sync dist/ … --delete`.

## Acceptance Criteria

- [ ] PDFs live somewhere the application deploy's `aws s3 sync dist/ … --delete` cannot remove them (or ship inside
      `dist/`, per question 1)
- [ ] PDFs are served over HTTPS by the existing distribution, from S3 through Origin Access Control (OAC), under a
      path that doesn't collide with the `/resources/` page
- [ ] Responses carry `Content-Type: application/pdf`, `Content-Disposition: inline`, and `X-Content-Type-Options:
      nosniff`
- [ ] Uploading PDFs is repeatable for dev, stage, and prod
- [ ] Each resource with a permitted PDF shows an `Open PDF` link that opens in a new tab. Others still read `Not yet
      available`
- [ ] Before publishing, document metadata (author, comments) is stripped. Sources arrive as PDF
- [ ] CDK assertions cover any new bucket or behavior
- [ ] Smoke tests check that one PDF URL returns 200 with `application/pdf`

## Scope

**In:** PDF hosting, headers, upload process, links on the Resources page, and a runbook whose commands list the
hosted PDFs and delete one file at a time.

**Out:** sign-in or signed URLs, embedded viewers or PDF.js, PowerPoint conversion and downloads, watermarking, the
current-book Additional Resources block (sc-634), and the rest of the Leader's Handbook kit (sc-678). No `4ls-org`
change. Germ Theory stays on SPC Press.

## Split recommendation

One story is enough. The epic already split platform hosting (this ticket) from per-book kits. A second Shortcut story
for the bucket versus the page would leave the smoke check with nothing to fetch, or would publish club documents
before the hosting path exists. Segments below keep the CDK change, the sync exclusion, and the first real file on
separate commits.

Do not absorb sc-678. This story publishes **one** permitted PDF so the link and the smoke check are real. sc-678
reuses the same path for the other Leader's Handbook titles.

## Related implementation

Repo: `profound-book-club` only.

**What already exists**

- `src/pages/resources.astro` already renders `Open {format}` with `target="_blank"` and `rel="noopener noreferrer"`,
  or `Not yet available` when `permittedFiles` is empty. A PDF file becomes the words `Open PDF`. No new link markup
  is required.
- `permittedFiles` in `src/content/resources.ts` keeps a file only when `permitted` is true and the URL matches
  `^https://`. A root-relative `/resource-files/…` URL would be dropped. Germ Theory's SPC Press URL must keep
  working. Extend the filter so a file is included only when `format` is `PDF` and the URL is either `https://…` or
  `/resource-files/{id}.pdf`. The site still never links a PowerPoint.
- Sergent rows still have `files: []`. Catalog ids are already stable (`abandon-performance-appraisals`, and so on).
- The distribution in `infrastructure/lib/cloudfront-distribution.ts` has one behavior, one OAC origin, and
  `securityHeadersPolicy`. That policy already sets `X-Content-Type-Options: nosniff` on every response
  (`contentTypeOptions: { override: true }`). It must **not** gain `Content-Disposition`: that header belongs only on
  the PDF path. Dev and stage also send `X-Robots-Tag: noindex`; the PDF behavior needs the same split.
- `expectSecurityHeaders` in `infrastructure/test/profound-book-club-stack.test.ts` asserts exactly one response
  headers policy. A PDF policy makes that two. Keep the default-policy assertions, and add assertions for the new
  behavior. There is no serialized CDK snapshot; assertions are the suite this repo has.
- The viewer-request function in `infrastructure/lib/www-redirect-function.ts` 301s `www` to the apex, then rewrites
  dot-less paths to `index.html`. A `…/{id}.pdf` URI has a dot, so it is not rewritten. The function is attached only
  to the default behavior. A second behavior that omits it would serve PDFs on `www` without the apex redirect.
  Attach the same function when the distribution has a certificate.
- Custom error responses map origin 403 and 404 to `/404.html` for the whole distribution. A missing PDF returns that
  page. Leave that as it is.
- Content deploys (`scripts/deploy-content-dev.sh`, and both `aws s3 sync dist/ … --delete` steps in
  `.github/workflows/main.yml`) would delete a prefix that is not in `dist/`. `aws s3 sync --delete --exclude
  'resource-files/*'` leaves that prefix alone.
- `scripts/external-links/crawl-html.ts` drops any URL on `profound-book-club.org` or a subdomain. Root-relative PDF
  hrefs are own-host links. Do not add them to `docs/external-links.md`. Still run `pnpm run check-external-links`
  on the segment that changes `/resources`, and confirm the inventory is unchanged.
- Smoke (`scripts/smoke-test/check-pages.ts`) fetches HTML pages only. `fetchPage` already returns status and headers.
  Add one PDF check there. It runs on stage and on prod after each deploy, so the object has to be in both buckets
  **before** the commit that adds the check is pushed. The content sync must already exclude the prefix, or that
  deploy deletes the object and smoke fails.
- Dev infra deploy is `source scripts/pro-dev.sh`, then `./scripts/deploy-infrastructure-dev.sh`. That script passes
  `--require-approval never`. Run `cdk diff` and stop before that script. Stage and prod infra still go out by pushing
  `main`. Dev content deploy stays `./scripts/deploy-content-dev.sh`.
- No resource PDFs are in this repo or the sibling checkouts. Permission is still an open epic question. sc-678's
  ready-when list is: permission recorded, metadata stripped, this hosting path in place, each permitted file linked
  and checked on prod. Files arrive as PDF.

**Recommended shape (question 1)**

Same website bucket, prefix `resource-files/`, one extra cache behavior on the existing origin (reuse one OAC origin
object; do not call `withOriginAccessControl` a second time). No new bucket and no DNS change. Files stay out of git.

Path: `/resource-files/{catalog-id}.pdf`.

PDF behavior: GET/HEAD, HTTPS redirect, caching optimized, the shared origin, the www function when present, and a
second response headers policy with the same security headers as the default policy (including nosniff, and noindex
off prod) plus `Content-Disposition: inline`. `Content-Type` comes from the object metadata, set by the upload to
`application/pdf`.

One script, `scripts/resource-pdfs.sh`, for dev, stage, and prod. It does not set `AWS_PROFILE`. The caller does,
for example `AWS_PROFILE=profound-book-club-dev ./scripts/resource-pdfs.sh publish`. The same command with
`profound-book-club-stage` or `profound-book-club-prod` targets that account. Exit if `AWS_PROFILE` is unset. Use the
AWS CLI with that profile. Do not call `load_cdk_aws_credentials`; that helper is for CDK and it unsets the profile.
Region stays `us-east-2`, and the stack name stays `ProfoundBookClubStack`. The bucket and distribution id come from
that stack's outputs, so the account is whichever profile is active.

`publish` syncs a gitignored `resource-pdfs/` directory to `s3://$bucket/resource-files/` without `--delete`, sets
`Content-Type` and `Content-Disposition`, then invalidates `/resource-files/*`. Site deploys already invalidate `/*`,
but an upload between deploys still needs its own invalidation. A partial local folder must not wipe PDFs that are
already published (that is why there is no `--delete`). Fail if `resource-pdfs/` is missing or empty.

`list` prints the keys under `resource-files/`. `delete <catalog-id>` removes exactly
`resource-files/<catalog-id>.pdf` and invalidates that one path. Reject a missing id, an extra argument, or an id
that contains a slash. No prefix delete and no `--recursive`.

[Resource PDFs runbook](../runbooks/resource-pdfs-runbook.md) shows those three commands with the profile set on the
command. Removing a file the catalog still links means `/resources` keeps `Open PDF` and the visitor gets the site
404, so the same procedure drops that row's `files` entry.

The pipeline does not upload PDFs. The files are not in git, so a workflow step would have nothing to sync. Stage and
prod publishes are this script with those profiles, run before the smoke commit.

Metadata stripping stays outside CI. The file is already a PDF. Strip author and comment metadata, then copy it to
`resource-pdfs/{catalog-id}.pdf`. Do not commit the PDF.

## Questions

1. **Where the PDFs live.** Recommend the same website bucket and a `resource-files/` prefix excluded from
   `aws s3 sync --delete`, files not committed. The epic also allows (a) a separate bucket and a second origin, or
   (b) committing the PDFs under `public/` so they ship inside `dist/`. (a) adds a bucket and another OAC for the
   same distribution. (b) versions the files with the site, but nothing on disk yet tells us the total size, and the
   first kit is already 12 binaries with more books behind it. The checklist below assumes the prefix. If this lands
   on (a) or (b), rewrite segments 1 and 2 before coding.
2. **Permission.** Has Dennis Sergent / The Sergent Results Group confirmed these documents can be shared publicly,
   per file or as a blanket? Record the answer here before any Sergent PDF is uploaded. Segment 1 does not wait on
   this. Segments 2's script can land without a file. Segment 3 does not start until the answer is yes for the file
   it publishes.
3. **Which file this story publishes.** Recommend exactly one permitted Leader's Handbook PDF, chosen when question 2
   is answered, recorded here by catalog id. The other titles stay `Not yet available` until sc-678. Do not publish a
   placeholder PDF. If no file is cleared, stop after segment 2.
4. **URL path.** Recommend `/resource-files/{catalog-id}.pdf`. Confirm, or name a different prefix before segment 1.
5. **Who uploads to stage and prod.** Decided: one local script, `scripts/resource-pdfs.sh`, for every environment.
   The caller sets `AWS_PROFILE` (`profound-book-club-dev`, `profound-book-club-stage`, or `profound-book-club-prod`).
   The pipeline does not upload the PDFs.

## Implementation Checklist

Questions 1, 4, and 5 have to be decided before segment 1. Question 2 has to be decided before segment 3. Question 3
names the smoke URL.

### Segment 1 — PDF behavior and headers (`profound-book-club`)

Infra only. No objects and no visitor change. Independently deployable.

- [ ] Questions 1, 4, and 5 are decided in this doc. The path below says `/resource-files/*`; use the chosen path if
      question 4 differs, and stop to rewrite this segment if question 1 is not the shared-bucket prefix.
- [ ] Extend `infrastructure/test/profound-book-club-stack.test.ts` first. Assert a cache behavior for
      `/resource-files/*` on the existing OAC origin; a second response headers policy with `Content-Disposition:
      inline` and `ContentTypeOptions`; nosniff still on the default policy; no `Content-Disposition` on the default
      policy; noindex still only on dev and stage, on both policies; the www viewer-request function on the PDF
      behavior when a certificate is set. Update `expectSecurityHeaders` so it no longer requires a single policy.
- [ ] Add the behavior and PDF response headers policy in `infrastructure/lib/`. Reuse one origin object. Share the
      www function onto that behavior when it exists.
- [ ] From `infrastructure/`: `pnpm run test` and `pnpm run build`. From the repo root: `pnpm run lint` and
      `pnpm run format:check`.
- [ ] With dev credentials, run `cdk diff` for `ProfoundBookClubStack`. Stop until the diff is confirmed. Then
      `source scripts/pro-dev.sh` and `./scripts/deploy-infrastructure-dev.sh`.
- [ ] On dev, read the live distribution and the PDF response headers policy. Confirm a cache behavior for
      `/resource-files/*` on the website-bucket origin, the www function on that behavior, `Content-Disposition:
      inline`, and `X-Content-Type-Options`. A request for a missing key returns `/404.html` through the default
      behavior, so it does not show `application/pdf`. The first real PDF response is the segment 3 check.
- [ ] Commit and push to `main`: `[sc-633] Serve resource PDFs with inline PDF headers`. No `[skip ci]`.
- [ ] That pipeline is green through Production before Segment 2.

### Segment 2 — Keep the prefix across content deploys, and add the upload script (`profound-book-club`)

No PDF bytes. Safe to ship before permission is confirmed.

- [ ] Add `--exclude 'resource-files/*'` to the `--delete` sync in `scripts/deploy-content-dev.sh` and to both content
      sync steps in `.github/workflows/main.yml` (stage and prod).
- [ ] Add `scripts/resource-pdfs.sh` for all three environments. Require `AWS_PROFILE` and refuse to run when it is
      unset. Do not assign a profile inside the script, and do not call `load_cdk_aws_credentials`. Read the bucket
      and distribution id from `ProfoundBookClubStack` in `us-east-2`. Subcommands: `publish` (sync `resource-pdfs/`
      onto `resource-files/` without `--delete`, set `Content-Type: application/pdf` and `Content-Disposition:
      inline`, invalidate `/resource-files/*`, fail if the local directory is missing or empty), `list` (list that
      prefix), and `delete <catalog-id>` (remove only `resource-files/<catalog-id>.pdf`, invalidate that path, reject
      a slash or any extra argument).
- [ ] Gitignore `resource-pdfs/`.
- [ ] Add `docs/runbooks/resource-pdfs-runbook.md`. Show `publish`, `list`, and `delete <catalog-id>` with
      `AWS_PROFILE` set on the command for dev, stage, and prod. Say that delete is one catalog id at a time. Say
      that a linked title also needs its catalog `files` entry cleared in the same change.
- [ ] `pnpm run lint` and `pnpm run format:check`. From `infrastructure/`: `pnpm run test`.
- [ ] Commit and push to `main`: `[sc-633] Keep resource PDFs out of the site sync`. No `[skip ci]`.
- [ ] That pipeline is green through Production before Segment 3. A content deploy after this must not be able to
      delete `resource-files/`.

### Segment 3 — First permitted PDF, Resources link, and smoke (`profound-book-club`)

Blocked on questions 2 and 3. One real file, then the page and the smoke check in the same commit, after the object
is already on dev, stage, and prod.

- [ ] Record permission and the catalog id in this doc.
- [ ] Strip author and comment metadata from the PDF. Copy it to `resource-pdfs/{catalog-id}.pdf`. Do not commit it.
- [ ] Publish to dev with `AWS_PROFILE=profound-book-club-dev ./scripts/resource-pdfs.sh publish`. `curl -I` the
      dev URL and confirm 200, `application/pdf`, `Content-Disposition: inline`, and `nosniff`. Open it in a browser
      tab and confirm the built-in viewer.
- [ ] Publish the same file to stage and to prod with the same script and `AWS_PROFILE=profound-book-club-stage` or
      `profound-book-club-prod`. Confirm the three headers on each host before the commit below. The next content
      deploy must use the segment 2 exclude.
- [ ] Allow `/resource-files/{id}.pdf` through `permittedFiles`, still PDF-only, and still allow the Germ Theory
      `https://` URL. Set `files` on that one catalog row to
      `{ format: 'PDF', url: '/resource-files/{id}.pdf', permitted: true }`. Leave every other Sergent row empty.
- [ ] Extend smoke so `GET /resource-files/{id}.pdf` returns 200 and `Content-Type` contains `application/pdf`. Also
      assert `Content-Disposition: inline` and `X-Content-Type-Options: nosniff`.
- [ ] `pnpm run lint`, `pnpm run format:check`, `pnpm run check`, `pnpm run build`, and
      `pnpm run check-external-links`. Do not add the PDF href to `docs/external-links.md` (own-host URLs are
      excluded). The Germ Theory SPC Press row stays as it is.
- [ ] Deploy content to dev (`source scripts/pro-dev.sh`, then `./scripts/deploy-content-dev.sh`). On
      `https://dev.profound-book-club.org/resources`, the chosen title shows `Open PDF` and opens the dev file in a
      new tab. Other Sergent rows still say `Not yet available`. Germ Theory still opens the SPC Press PDF. Confirm
      the dev content deploy did not remove `resource-files/`.
- [ ] Commit and push to `main`: `[sc-633] Link the first hosted resource PDF`. No `[skip ci]`.
- [ ] That pipeline is green through Production. Spot-check the same `Open PDF` link on
      `https://profound-book-club.org/resources`, and the PDF URL on stage.

### Final

- [ ] Segment 3's pipeline run is green. Dev was checked before the segment 3 push. Stage and prod already had the
      object before that push.
- [ ] CDK coverage is the assertion updates from segment 1 (behavior, OAC origin, PDF response headers). No new
      application unit-test runner. Smoke covers the one PDF URL.
- [ ] `docs/external-links.md` still matches the built off-site links. The new href is own-host and stays out of that
      list.
- [ ] Long files: if `cloudfront-distribution.ts` or the headers module is past ~200 lines and hard to follow, split
      it in its own segment, push, and wait for that pipeline.
- [ ] Story-kickoff alignment: questions 1–5 are answered in this doc. Question 5 is decided. sc-678 uses
      `scripts/resource-pdfs.sh` with `AWS_PROFILE` set for the target account to publish, list, or delete one file,
      and clears the catalog `files` entry when a title comes down. sc-634 is untouched.

## Notes

- The page copy is already `Open PDF` when `format` is `PDF`. This story fills `files` and teaches `permittedFiles`
  about the new path.
- Replacing a PDF reuses the catalog id, so the URL stays stable. `publish` invalidates `/resource-files/*`.
  `delete <catalog-id>` invalidates only that file. The profile is always set by the caller.
- A content deploy that forgets the exclude will delete every hosted PDF on the next `--delete` sync. Both workflow
  syncs and the dev content script change in the same segment so the three environments match.
