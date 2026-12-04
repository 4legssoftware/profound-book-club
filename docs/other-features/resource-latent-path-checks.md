# Verify the resource states that today's data never reaches

**Shortcut:** not created yet

**Background:** [`../changelogs/20261202-resources.md`](../changelogs/20261202-resources.md)

## Summary

As the site maintainer, I want the two resource states that no current book exercises to be checked before a real
book hits them, so that rotating to a book with no hosted PDFs, or one with both a conversation and resources, does not
break the home page.

Two behaviors shipped and were accepted without being observed:

- **Both pills on one chronology row.** The `See conversation` and `See resources` links stack in `.chron-body`
  ([`Chronology.astro`](../../src/components/Chronology.astro)). Conversation `relatedBookId`s and resource `bookIds`
  are disjoint sets today, so no row shows both. The layout was accepted by reading the markup and the prototype, with
  no mobile check.
- **A current book with no resources, or with a title that has no PDF yet.**
  [`CurrentBook.astro`](../../src/components/CurrentBook.astro) hides `Additional Resources` when the filtered list is
  empty, and links a title without a permitted PDF to `/resources?book={id}&q={title}`. *The Leader's Handbook*, the
  current book, has a PDF for every title, so neither path has run. The next book, *Signals & Levers* (starting
  2027-01-08), has no catalog rows, so the hide path runs at the next rotation.

## Acceptance Criteria

- [ ] A fixture or local catalog edit makes a chronology row show both pills, and it is checked at phone and desktop
  widths. The fixture is removed afterward
- [ ] A local rotation to a current book with no catalog rows shows no `Additional Resources` heading, blurb, or empty
  list, and the page still builds and passes smoke
- [ ] A local rotation to a current book with a title that has no permitted PDF links that title to
  `/resources?book={id}&q={title}`, and the Resources page opens filtered to it
- [ ] The result of each check is recorded here, and the pieces that need automation (a smoke assertion, a unit test of
  the block's condition) are added or declined with a reason

## Scope

**In:** checking the three states above and any small fix they reveal.

**Out:** new pill designs, kit content, and rotating the real current book.

## Questions

1. **When?** The hide path is exercised for real when *Signals & Levers* becomes current. Check it before that rotation,
   not after.
2. **Automate any of it?** The current-book block logic is a short condition over `filterResources`. A unit test is
   cheap if the condition is moved out of the Astro file. The dual-pill layout is visual and is probably a manual
   check.

## Implementation Checklist

## Notes

- Add the resources step to the [book rotation runbook](../runbooks/book-rotation-runbook.md) if a check here becomes a
  required step.
