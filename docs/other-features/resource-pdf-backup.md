# Hosted resource PDFs can be recovered if the bucket or the local folder is lost

**Shortcut:** not created yet

**Background:** [`../changelogs/20261202-resources.md`](../changelogs/20261202-resources.md) and
[ADR-003](../adrs/adr-003-resource-catalog-and-pdf-hosting.md)

## Summary

As the site maintainer, I want a recoverable copy of every published resource PDF, so that a deleted object, a
destroyed dev or stage stack, or a lost laptop does not mean asking Dennis to resend the files.

Today there are two copies of each PDF per environment at most: the gitignored `resource-pdfs/` folder on the
publisher's machine, and the objects in `resource-files/` in each website bucket. The bucket in
[`website-bucket.ts`](../../infrastructure/lib/website-bucket.ts) is not versioned. Prod is `RETAIN`. Dev and stage use
`DESTROY` with `autoDeleteObjects`, so removing the stack deletes the PDFs. `resource-pdfs.sh delete` is permanent, and
`publish` overwrites an object with no previous version.

The count will grow as more kits are published, and the originals are Dennis's documents, so re-collecting them is a
real cost.

## Acceptance Criteria

- [ ] Overwriting or deleting a prod PDF can be undone, or a second copy exists that is not on one machine
- [ ] The runbook says where the copies are and how to restore one file and all files
- [ ] Restoring is tried once on dev with a deleted file, and the visitor sees the PDF again
- [ ] Removing the dev or stage stack does not lose the only copy of any file

## Scope

**In:** the backup choice, any CDK change it needs, and a runbook section for restore.

**Out:** changing where the PDFs are served from, publishing in CI, and PDF content or metadata work.

## Questions

1. **Which copy is the backup?**
   - (a) Enable S3 versioning on the prod website bucket, with a lifecycle rule that expires old versions. This protects
     overwrites and deletes on prod but not the loss of the bucket.
   - (b) A private backup bucket or prefix in the prod account that `publish` also copies to, never synced with
     `--delete`.
   - (c) A private repo or encrypted folder for the originals, outside this public repo.
   - (d) Combinations. Versioning on prod plus (b) or (c) for the originals.
2. **Does versioning affect the site sync?** `aws s3 sync … --delete` on a versioned bucket creates delete markers
   rather than removing data. Confirm the `resource-files/*` exclude still behaves and that the bucket does not grow
   without bound.
3. **Do dev and stage need protection?** They can be republished from the same originals. If the originals are backed
   up, stage and dev can stay disposable.

## Implementation Checklist

## Notes

- A restore is not complete until the object has the right `Content-Type` and `Content-Disposition` and the
  `/resource-files/*` path is invalidated. `publish` already does this, so restoring to the local folder and running
  `publish` is the simplest path.
