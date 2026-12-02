# Link chronology entries to their resources [sc-632]

**Shortcut:** [sc-632](https://app.shortcut.com/4legssoftware/story/632)

**Related epic:** [Resources — companion documents for the books we read](e629-resources.md)
([epic 629](https://app.shortcut.com/4legssoftware/epic/629)). This is Story 3: chronology rows with at least one
catalog resource show a `See resources` pill to `/resources?book={id}`. It inherits the epic's chronology ↔ Resources
deep-link intent and the sc-631 `book` URL parameter. It does **not** take on the current-book Additional Resources
block ([sc-634](https://app.shortcut.com/4legssoftware/story/634)), PDF hosting ([sc-633](sc-633-host-resource-pdfs.md)),
or per-book kits ([sc-678](https://app.shortcut.com/4legssoftware/story/678)+). Catalog ([sc-630](sc-630-resource-catalog-and-page.md))
and filters ([sc-631](sc-631-search-and-filter-resources.md)) are already done.

## Summary

Chronology rows for books that have resources show a `See resources` pill linking to the Resources page filtered to
that book. The pill matches the existing `See conversation` style and stays readable on mobile when a row has both.

## Acceptance Criteria

- [x] A chronology row with at least one resource shows `See resources`, linking to `/resources?book={id}`
- [x] Rows with no resources show no pill
- [x] The pill sits next to the existing `See conversation` pill and matches its style
- [x] A row with both pills lays out cleanly on mobile

## Scope

**In:** chronology markup/styles for the resources pill; any small shared helper for “book has resources”; a
conventions note if the conversation pill is already documented there.

**Out:** filter implementation (done in sc-631), current-book Additional Resources (sc-634), kit content, PDF hosting,
conversation pill behavior changes beyond sharing layout space. No `4ls-org` or CDK change.

## Split recommendation

One story is enough. The epic already sized Story 3 as the chronology pill alone. The work is one repo, one
component, and a thin visitor surface — not worth a second Shortcut ticket.

## Related implementation

Repo: `profound-book-club` only.

**Already in place:**

- `src/components/Chronology.astro` renders each chronology row and, when
  `conversations.filter((c) => c.relatedBookId === id).length > 0`, a
  `See conversation` / `See N conversations` link to `/conversations` with classes `chron-conversations` and
  `chron-conversations-label`. Styles live in the component `<style>` block (JetBrains Mono uppercase pill).
- `src/content/resources.ts` exports `resources` and `resourceBooksWithResources` (books that appear on at least one
  catalog row). Presence check matches the prototype:
  `resources.some((resource) => resource.bookIds.includes(book.id))`.
- sc-631 honors `/resources?book={id}` (omit empty `topic` / `q`). Deep link behavior is already verified on prod.
- Catalog today pairs resources with `leaders-handbook`, `new-economics`, `win-win`, and `out-of-the-crisis` only.
  Conversation `relatedBookId`s are a disjoint set (e.g. `leadership-is-language`, `demings-journey`, …). **No
  chronology row currently gets both pills.** Dual-pill layout still ships in this story so later kits / reviews do
  not require a follow-up; dual-pill layout follows the column stack (question 3 — no forced probe).

**Prototype reference (`profound-conversations`):**

- `src/routes/index.tsx` `ChronologySection`: after the conversation link, if any resource includes `b.id`, render
  another `Link` with the same `chron-conversations` / `chron-conversations-label` classes to `/resources` with
  `search={{ book: b.id, topic: "", q: "" }}`. Label is always `See resources` (no count).
- Pills are siblings inside `.chron-body` (`flex-direction: column; gap: 0.5rem`), so they stack vertically — including
  on mobile. Live site should match that stacking unless Questions decide otherwise.

**Docs / smoke:**

- `docs/content-conventions.md` documents the conversation pill; extend it for `See resources` in the same change.
- Same-origin `/resources?book=…` is not an external URL. No `docs/external-links.md` change expected; still run
  `pnpm run check-external-links` if any absolute visitor URL appears.
- Smoke can keep fetching `/` as HTML; optional assertion that a `See resources` href appears is nice-to-have, not
  required for AC.

## Questions

1. **Pill layout when both are present** — Decided: column stack in `.chron-body` (prototype / Lovable). Conversation
   pill above, resources pill below; same classes and vertical gap. Not a horizontal `flex-wrap` row.
2. **Label copy** — Decided: always `See resources` (no count).
3. **Dual-pill verify with today's catalog** — Decided: column stack is enough; no dual-pill visual probe. Verify
   resources pills and conversation pills on the rows that have each today.
4. **Conventions doc** — Decided: update `docs/content-conventions.md` in the same segment to mention `See resources`
   beside the conversation pill note.

## Implementation Checklist

### Segment 1 — Chronology `See resources` pills (`profound-book-club`)

Ship the visitor-facing pills. Independently shippable once filters already honor `?book=`.

- [x] Questions 1–4 are decided in this doc.
- [x] In `Chronology.astro`, import the catalog (or a tiny helper) and, for each book with at least one resource,
      render a `See resources` link to `/resources?book={book.id}` using the same pill classes as the conversation
      link. Rows with no resources get no resources pill.
- [x] Layout: stacked siblings in `.chron-body` (question 1). No horizontal wrap group.
- [x] Update `docs/content-conventions.md` for `See resources` (question 4).
- [x] `pnpm run lint`, `pnpm run format:check`, `pnpm run check`, `pnpm test`, and `pnpm run build`. Run
      `pnpm run check-external-links` if any new absolute visitor URL appeared (expect none).
- [x] Deploy content to dev (`source scripts/pro-dev.sh`, then `./scripts/deploy-content-dev.sh`).
- [x] **Verify (dev):**
      1. Open `https://dev.profound-book-club.org/#chronology` (or `/#book-leaders-handbook`). Confirm
         `leaders-handbook`, `new-economics`, `win-win`, and `out-of-the-crisis` each show a `See resources` pill, and
         a book with no catalog pairing (e.g. `demings-journey`) does not.
      2. Click `See resources` on *The Leader's Handbook* → lands on
         `https://dev.profound-book-club.org/resources?book=leaders-handbook` with that book's resources filtered
         (count shows filtered `N resources of M`).
      3. Confirm a conversation pill still works (e.g. *Leadership Is Language* → `/conversations`).
      4. Dual-pill mobile: skipped per question 3 (column stack accepted without a forced dual-row probe).
      Recorded: four `?book=` pills on dev; `demings-journey` has conversation only; Leader's Handbook →
      `/resources?book=leaders-handbook` (book select set; `13 resources of 13` — all catalog rows pair with it);
      `?book=win-win` → `2 resources of 13`; conversation pill still present on *Leadership Is Language*.
- [x] Commit and push to `main`: `[sc-632] Link chronology rows to filtered resources`. No `[skip ci]`.
      (`1253b6e`)
- [x] That pipeline is green through Production. Spot-check
      `https://profound-book-club.org/#book-leaders-handbook` and the filtered Resources URL.
      Pipeline: [Main success](https://github.com/4legssoftware/profound-book-club/actions/runs/46935142194).
      Prod: four `See resources` pills; `demings-journey` conversation-only.

### Final

- [x] Segment 1's pipeline run is green (`1253b6e`, Main success). Dev was checked before the push; prod spot-check
      done.
- [x] Coverage: no new unit tests required (presence is catalog-driven markup; filter behavior already covered by
      sc-631). Build/smoke still cover `/` and `/resources`. No CDK change.
- [x] Long files: `Chronology.astro` is 170 lines with co-located styles — under ~200; left in-file.
- [x] Story-kickoff alignment: questions answered before coding; one shippable segment; Final assumes the push
      already happened.

## Notes

- Stories 1 → 2 → 3 need no new PDFs. This story depends on sc-631's `book` URL parameter (done).
- As kits add more `bookIds`, more chronology rows pick up the pill automatically — no hard-coded id list.
- sc-634's `Browse resources →` uses the same `?book=` pattern for the current book; this story only touches
  chronology.
