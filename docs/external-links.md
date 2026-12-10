# External links

Visitor-facing `http` and `https` links in the built site, and the check that they stay active and current.
Collected from `dist/` after `pnpm run build` (`index.html`, `conversations/index.html`, `resources/index.html`,
`404.html`). The set below was first collected on 14 Oct 2026. The current-book PDF was added on 29 Oct 2026. The 4
Legs Software post was added on 3 Nov 2026. The Resources attribution link was added on 30 Nov 2026.

The check is a small TypeScript script plus one pipeline job. A plain GET is enough for every link below.

## Visitor links

Eighteen links. Home renders the three newest reviews, the three Of Interest cards, the current-book PDF, and the
Leader's Handbook review when that book is current. `/conversations` renders all eleven reviews. `/resources` credits
The Sergent Results Group and SPC Press, and links the Germ Theory PDF and the Leader's Handbook review when
permitted. No other external visitor link appears in the built HTML.

### Reviews

Source `src/content/conversations.ts`. The label is the review title, which is also the anchor text. **Current**
means the live title still matches that label.

| Page | Label |
| ---- | ----- |
| `/`, `/conversations` | Leadership Is Language |
| `/`, `/conversations` | Better Communication for Testers: Lessons from a Submarine |
| `/`, `/conversations` | What the Sidewinder Missile Teaches About Leading Teams |
| `/conversations` | How to get the most from the constraint on your (testing) process – A review of The Phoenix Project by Gene Kim, Kevin Behr, and George Spafford |
| `/conversations` | Quality Comes First — a review of Deming's Road to Continual Improvement by William W. Scherkenbach |
| `/conversations` | Rebels of Reason Review: How AI Got Here and Why It Matters |
| `/conversations` | A Great Resource for Leaders in Test and Quality — a review of Learning to Lead, Leading to Learn by Katie Anderson |
| `/conversations` | Think Slowly When You Are Testing — and Think Slowly When You Are Automating |
| `/conversations` | Deming's 1950 Japan Lectures: Notes from Kilian's Book |
| `/conversations` | A Review of Understanding Variation — The Key to Managing Chaos by Donald J. Wheeler |
| `/conversations` | A Review of Deming's Journey to Profound Knowledge by John Willis with Derek Lewis |

- https://4legssoftware.com/posts/leadership-is-language.html
- https://testandanalysis.home.blog/2026/10/06/help-to-move-from-test-execution-to-decision-making-a-review-of-leadership-is-language-by-l-david-marquet/
- https://testandanalysis.home.blog/2026/09/15/creative-teamwork-for-quality-a-review-of-sidewinder-creative-missile-development-at-china-lake-by-ron-westrum/
- https://testandanalysis.home.blog/2026/06/02/how-to-get-the-most-from-the-constraint-on-your-testing-process-the-phoenix-project-by-gene-kim-kevin-behr-and-george-spafford/
- https://testandanalysis.home.blog/2025/09/16/quality-comes-first-a-review-of-demings-road-to-continual-improvement-by-william-w-scherkenbach/
- https://testandanalysis.home.blog/2025/06/10/we-can-learn-so-much-from-how-ai-got-here-a-review-of-rebels-of-reason-by-john-willis-with-derek-lewis/
- https://testandanalysis.home.blog/2024/09/24/a-great-resource-for-leaders-in-test-and-quality-a-review-of-learning-to-lead-leading-to-learn-by-katie-anderson/
- https://testandanalysis.home.blog/2024/04/16/think-slowly-when-you-are-testing-and-think-slowly-when-you-are-automating/
- https://testandanalysis.home.blog/2024/02/20/get-insights-from-the-world-of-w-edwards-deming-by-cecelia-s-kilian/
- https://testandanalysis.home.blog/2024/01/23/a-review-of-understanding-variation-the-key-to-managing-chaos-by-donald-j-wheeler/
- https://testandanalysis.home.blog/2023/10/03/a-review-of-demings-journey-to-profound-knowledge-by-john-botchagalupe-willis-with-derek-lewis/

URLs are in the same order as the table.

### Of Interest

Source `src/content/psas.ts`. Page `/` only. The label is the card title. The anchor text is `Visit`. These links are
checked for **active** only.

- Tools & Methods Catalog in DemingNEXT  
  https://www.youtube.com/playlist?list=PLdxAnF1F8MHA
- 14 Points for Management  
  https://www.youtube.com/playlist?list=PLIpkt_z8kJT8CIlnRfLk8r40LaTRJH9O5
- In Their Own Words  
  https://podcast.deming.org/

### Resources

Source `src/content/resources.ts`, `src/pages/resources.astro`, and `src/components/CurrentBook.astro`. Pages
`/resources` and `/`. Checked for **active** only. Sergent Results Group and SPC Press & Dr. Donald J. Wheeler appear
as Sources on both `/resources` and the home Additional Resources block. Sergent Results Group is also each Sergent
row attribution on `/resources`. SPC Press is also the Germ Theory "PDF hosted by" link on `/resources`.

| Page | Label |
| ---- | ----- |
| `/` | Sources · The Sergent Results Group |
| `/resources` | Sources · The Sergent Results Group |
| `/resources` | Dennis Sergent · The Sergent Results Group (row attributions) |

- The Sergent Results Group  
  https://www.sergentresults.com/

| Page | Label |
| ---- | ----- |
| `/` | Sources · SPC Press & Dr. Donald J. Wheeler |
| `/resources` | Sources · SPC Press & Dr. Donald J. Wheeler |
| `/resources` | PDF hosted by SPC Press & Dr. Donald J. Wheeler |

- SPC Press & Dr. Donald J. Wheeler  
  https://www.spcpress.com/

| Page | Label |
| ---- | ----- |
| `/` | A workbook for leaders in test and quality – A review of The Leader's Handbook by Peter R. Scholtes |
| `/resources` | Open Article · A workbook for leaders in test and quality – A review of The Leader's Handbook by Peter R. Scholtes |

- A workbook for leaders in test and quality  
  https://testandanalysis.home.blog/2026/12/08/a-workbook-for-leaders-in-test-and-quality-a-review-of-the-leaders-handbook-by-peter-r-scholtes/

### Current book

Source `src/content/currentBook.ts` (Week 8 schedule) and `src/content/resources.ts` (Additional Resources title
when the PDF is off-site). Page `/` (and Open PDF on `/resources`). Checked for **active** only. Week 8 and the
Germ Theory Additional Resources title share one URL.

| Page | Label |
| ---- | ----- |
| `/` | Related reading · The Germ Theory of Management · Myron Tribus |
| `/` | The Germ Theory of Management |
| `/resources` | Open PDF · The Germ Theory of Management |

- https://www.spcpress.com/ink/pdf/Germ-Theory-of-Management.pdf

## Excluded

| What | Where in the build | Reason |
| ---- | ------------------ | ------ |
| `mailto:robert.park+profound@4legssoftware.com` | `/` only. Built href is percent-encoded. Label: Get in Touch | Not an http(s) page |
| `https://schema.org` | JSON-LD `@context` on `/`, `/conversations`, `/resources`, and `/404` | Vocabulary id, not a visitor page |
| `https://fonts.googleapis.com`, `https://fonts.gstatic.com`, and the Google Fonts CSS `href` | `<head>` of every page | Stylesheet and preconnect |
| `http://www.w3.org/2000/svg` | Hero SVG markup | XML namespace |
| `/`, `/conversations`, `/resources`, `/#…`, `#…`, `/favicon.svg`, `/_astro/…` | Nav, chronology, review **Re:** lines, 404, stylesheets | Our site. `smoke-test` covers the deployed pages |

`astro.config.mjs` sets `site` to `https://profound-book-club.org`. Also exclude any absolute URL on that host, `www`,
`stage`, or `dev`.

## Check

**Active** (every visitor link): GET, follow redirects, final status 2xx. An unexpected redirect is a final URL whose
host differs from the link we stored, or whose path changes by more than a trailing slash. `http` to `https` on the
same host is fine.

**Current** (reviews only): decode HTML entities, then compare words in order. Case, dashes, and quotation marks are
ignored, and either title may contain extra words (the card text is not always byte-identical to the WordPress
title). `og:title` is checked first, then `<title>`. Of Interest and the current-book PDF have no title check. The
YouTube card title is ours, not the channel page title.

Probe on 14 Oct 2026, one request with a named user agent and no browser: the seminar returned 200 with no redirect;
the YouTube channel URL returned 200 with no redirect; the Leadership Is Language `og:title` matched the stored title
(`&#8211;` is the same en dash we store), and `<title>` was that string plus ` – TestAndAnalysis`.

A new review URL goes in the Reviews list, in the same order as its title row. Any other new visitor URL goes after
`### Of Interest`. URLs above that heading are paired one-to-one with the review title table, so a non-review URL
placed there fails the check before any fetch. List a shared URL once and name each anchor.

Run `pnpm run check-external-links` locally. The script crawls visitor links from `dist/` (build first) and compares
that set to the visitor URLs in this file. A URL on only one side fails the run and names the URL, before any fetch.
A listed link that is rendered but not active fails separately. Hidden anchors count. The script accepts a directory
argument so a fixture can be checked without shipping it. Exit non-zero on a miss. No new dependencies.

The pipeline runs that command once, in a job parallel to `smoke-tests-prod`, after production is already deployed.
The job downloads the `dist` artifact from `build` and does not use AWS credentials. `summary` and `notify` include
it, so a failure fails the workflow and Slack without holding the release. It does not run on the stage path. The
Thursday cron on `main.yml` re-runs the same workflow, so the check is repeated then. `smoke-test` stays the check of
our own pages.
