---
name: migratelens-voice
description: How MigrateLens pages, reports, emails and social posts should read and look so they sound like a person who went through Australian skilled migration, not like generic AI copy. Use before writing or changing any user-facing text or page layout in this repo (homepage, check flow, free result, checkout, report, sample, occupation, state, guide and update pages, emails, reels and captions).
---

# MigrateLens voice

The site was judged "AI-generated, boring, and unclear about what it offers" (founder, 3 Dec 2026). The evidence behind these rules is in `~/aveo-projects/migratelens-research/reports/MigrateLens copy and conversion.md`. These rules sit on top of `CLAUDE.md` "Product constraints" and `docs/STRATEGY.md`; where they meet, the hard rules there win.

## Who reads this

- Skilled migrants planning or waiting on a 189, 190 or 491 visa. Most are Indian, many read English as a second language, about 80% are on a phone.
- They arrive anxious, often on a round day. The question in their head: **"I have X points. Why no invite, and will I ever get one?"**
- They describe themselves in shorthand: occupation, points, onshore or offshore, date of effect. Example from a real thread: "85 points CPM offshore DOE 05/08/2025".

## What we offer (say it the same way everywhere)

Use `src/lib/offer/report-offer.ts` for the list and the offer line. Never invent a second description.

- **Free check:** your points and a result for each of the 189, 190 and 491. No email; the answers never leave the browser (we count anonymous visits and check steps only, never answers).
- **Full report** for your occupation and score: how many EOIs score above you, the last six 189 cut-offs, what each state invited at or below your points, the dates that will cost you points and what would change your result, plus an estimated wait (labelled as an estimate). A PDF to keep, 7 days to correct your answers.
- **Price:** free for the first 100 (show the real number left from the quote), then the quote's price. Full refund within 7 days. Prices and counts only ever come from the quote, never typed into copy.

## Use their words

Use freely: points, invite, invitation, round, cut-off, EOI, occupation, 189 / 190 / 491, state nomination, onshore, offshore, PTE, skills assessment, date of effect, lodge.

Explain once, on first use on a page, in a few plain words: EOI ("your Expression of Interest in SkillSelect"), SkillSelect, ANZSCO, "<20" (published as "fewer than 20", so it could be 0 to 19), date of effect.

Avoid our own metaphors as the main words: "outlook", "picture", "pathway", "your Australian ___", "stamp" as a noun for a result. A stamp may *show* a result; the words say "result" or name the label ("Strong", "Long wait").

## Hard rules (never break)

- No percentage chances, no "%" or "per cent" next to a chance.
- EOIs are not people. Say "EOIs", never "people" or "applicants ahead of you".
- A published "<20" is a range 0 to 19. Never a number, never zero.
- A missing round row means "not invited in that round", never 0.
- Information, not advice: no "you should", no "apply to X", no "best state". Estimates are labelled as estimates.
- No testimonials, user counts, invented numbers or fake urgency (no timers). The founding count is the real one from the quote.
- The founder stays anonymous. "Made by a skilled migrant who went through it" is fine; no name, photo or employer.
- No agency named in copy.
- `BANNED_COPY` in `src/lib/report/copy.ts` still applies to the modules it covers.

## Patterns that make copy read as AI (do not write these)

| Pattern | Example from the old site | Write instead |
|---|---|---|
| Three-part slogans | "Your points. Your occupation. Your Australian outlook." | One plain sentence that says what happens. |
| Mirrored pairs | "Your stamps say where you stand. The full report says why." | Say the one thing that matters to the reader now. |
| "X, not Y" corrections | "Historical evidence, not eligibility." (30 times on /sample/) | One disclaimer per page, in the footer of the section that needs it. |
| "Your ___" on every heading | "Your outlook", "Your three visas", "Your best route" | Headings as the reader's question: "Which visa fits your score?" |
| Abstract headers | "A score is only part of the story." "Put your points on the map." | Name the thing: "How many EOIs score above 80 for your occupation?" |
| Explaining the chart instead of labelling it | "Patterned bars show ranges; their height marks the upper bound." | Put "fewer than 20" on the bar itself. |
| Repeated caveats | 8 caveats on the homepage | One source line per section, one disclaimer per page. |
| Buzzwords | unlock, seamless, empower, journey, navigate, delve, leverage, robust, comprehensive, insights, landscape, tailored, crucial, pivotal | Plain verbs: check, see, count, compare, show. |
| Hedge stacks | "may potentially", "could possibly" | Say it once, with the date and source that limits it. |
| Endless short punchy lines | "Pick a state. See the evidence." | Vary sentence length; most sentences 10 to 20 words, none over 25. |

## How to write

1. **Lead with the reader's number or the real number.** "Among {pool} Software Engineer EOIs, {above} score above your 80." (both from code) beats any adjective.
2. **Be specific.** Name the occupation, the round date, the state. "189 hasn't listed Software Engineer since Nov 2024."
3. **One idea per sentence.** Year 6 to 8 reading level. Common words ("buy", not "purchase").
4. **Numbers as numerals, dates as "15 Oct 2026".** Points as "80 points".
5. **Headings answer or ask the reader's question.** No slogans.
6. **First person plural for the site, second person for the reader,** used sparingly. Not every block needs "your".
7. **Show, then tell.** A real chart, real count or real report crop first; one sentence of meaning after it.
8. **Admit limits once, plainly.** "This is published data, not migration advice."

## How it should look

- **Real things over decoration.** Show real report sections (real components, sample data, labelled "Sample") instead of wireframe placeholders, icons or empty mock cards.
- **A stamp only when it carries a result,** at most one stamp group per screen, and results that differ (not the same label four times). No placeholder stamps ("YOUR STAMP").
- **Vary the rhythm.** Not every section is "small label + big heading + grey line + cards". Use a dark band, a row of large real numbers, a real document crop.
- **Little fine print.** Grey footnotes only where a number needs its source. Body text at least 16px on phones.
- **Phone first.** The first screen on a 390 px phone shows: what this is, the main button, and the offer.
- **Performance and SEO are fixed costs:** Lighthouse 100, no decorative image as the Largest Contentful Paint, one h1 per page, URLs, titles, meta descriptions and JSON-LD unchanged unless a task says otherwise.

## Before you ship copy

- Can a newcomer say back in 5 seconds: what it is, who it's for, what they get, what it costs, what to do next?
- Read it aloud. Would a friend who went through the process say it this way?
- Search your diff for the patterns table above and for "not a", "Your ", "outlook", "picture", "journey".
- Every number traces to code and a dated source.
