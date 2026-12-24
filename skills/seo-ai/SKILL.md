---
name: seo-ai
description: Get a public site found, quoted correctly and recommended in AI answers (ChatGPT, Claude, Perplexity, Gemini, Google AI Overviews and AI Mode) by honest means. Use for "why doesn't ChatGPT mention us", AI SEO, GEO, AEO or AI visibility. Normal ranking and indexing stay with `seo`.
---

# SEO for AI answers

For public sites. It builds on `seo`: its page checklist and spam limits apply here too.

## How answers are made
The assistant searches, often with several rewritten queries, reads some pages, writes an answer and links some of them. Google picks from its normal index and ranking, so a page must be indexed and allowed a snippet. Being cited and being recommended are different things. It is the same SEO underneath: the same pages and the same rules as `seo`.

## Flow
1. Access: is the page indexed, readable without JavaScript and allowed for the search bots (table below)? In Search Console, is the site included in the generative AI setting? Use `seo-checker` when it exists for the site.
2. Questions: 10-20 real customer questions without the brand name, from sales chats, support and Search Console. Never invent demand.
3. Baseline: ask each question by hand in the assistants customers use, signed out or with memory off, same place and language, on three different days. Note: mentioned, own site cited, others named, sources, wrong facts. The user runs them, or agrees that we do it in the browser. No scripts.
4. Gap: for each lost question, decide: no access, no page answers it, our answer is weak, facts differ between places, or others are the trusted source.
5. Fix at most five, best first. Report as `seo` does, adding the evidence grade.
6. Measure again after 4-8 weeks.

## Tactics
Grades: **official** (the platform says it), **measured** (a study found it, may not transfer), **unproven**.

| Tactic | Do | Limit | Grade |
|---|---|---|---|
| Query fan-out | one strong page answers the main question and its natural follow-ups | never a page per variation: scaled content abuse | official |
| Structured data | valid markup that matches the page and identifies the organisation | not required for AI answers; no special markup | official |
| Outbound links | link the primary source beside each claim | for the reader, no link swaps | measured |
| Entity consistency | same name, address, category and description on the site and real profiles; `sameAs` to real profiles | no fake or empty profiles | official for telling an organisation apart, unproven for AI answers |
| Non-brand questions | answer the category question honestly: who it is for, price, limits | no brand stuffing | measured |
| Sites already cited | read the baseline's sources; earn a place where customers really are (reviews, trade press, communities), as yourself | no undisclosed promotion, no paid or fake posts | measured |
| Topic network | pages for real needs, linked in the text | no filler pages | official for links and usefulness, unproven as an AI trick |
| Passages | answer first, then detail; each section makes sense alone | no chopping text up, no rewriting for machines only | official that it is not needed, useful to readers |
| Plain statements | "{who} does {what} for {whom} in {where}", with units and dates | no stiff sentence patterns for machines | unproven |
| Third-party lists | ask real editors, offer data or a trial; correct wrong entries | paid placement disclosed with `rel="sponsored"`; own "best of" lists say who wrote them and judge fairly | measured, mixed |
| Press | real news to relevant journalists; wire copies for reach | keyword links in distributed releases are link spam; use `nofollow` | official for the limit, unproven for AI answers |

Also worth having: something first-hand to cite (own data, tests, prices, photos), current facts, and product feeds or Business Profile for shops and local firms.

## What studies found
Single studies, dated, mostly US English or run by companies that sell AI-visibility tools.
- 2024 research benchmark (arXiv 2311.09735): adding sources, quotes and statistics raised a page's share of the answer by roughly 30-40% on the study's main measure; adding keywords did little. The setup used five fetched pages, not today's assistants. Quotes and figures must be real.
- 2026 vendor test (Ahrefs, 9,886 answers): own promotional pages helped a new brand and hardly moved a known one. When a page was cited, the answer still left the brand out 43% of the time. Most citations came and went.
- November 2026 study (Babel42, 257 US questions): when an assistant recommended a brand, it linked that brand's own site just 15% of the time, and all five assistants shared a source in 8% of same-day comparisons (23 of 286). Check each assistant separately and care about what others say.

## Wrong or harmful answers
Fix our own pages and profiles first. Then ask the cited site for a correction with proof. Then use the assistant's feedback button. Never plant counter-content.

## Being read by AI services
Access comes first and promises nothing. Check `robots.txt`, firewall and CDN bot rules. The user decides about training access.

| Service | Search and answers | Visit a user asks for | Training |
|---|---|---|---|
| ChatGPT | `OAI-SearchBot` | `ChatGPT-User` | `GPTBot` |
| Claude | `Claude-SearchBot` | `Claude-User` | `ClaudeBot` |
| Perplexity | `PerplexityBot` | `Perplexity-User` | none |
| Google | `Googlebot` | - | `Google-Extended` |

- `ChatGPT-User` and `Perplexity-User` act for a person and may not follow `robots.txt`.
- `Google-Extended` is a `robots.txt` token for Gemini training and grounding; it does not affect Search ranking or inclusion.
- To leave Google's AI features but stay in Search, use the generative AI control in Search Console settings.
- `llms.txt` is optional: Google does not need it, and it does no harm if other services want it.
- Not every crawler runs JavaScript: put main content in the HTML.

## Measuring
- Search Console generative AI reports: clicks, CTR and impressions. Query groups and impression share are still rolling out, so the report may not show them yet.
- Mention rate = mentions / valid runs. Always state the number of runs.
- Clicks, enquiries and sales decide. One mention in one chat is an anecdote.

## Hard stops
If asked for one of these, name the policy it breaks and offer the allowed way.
- Hidden text or instructions aimed at AI systems.
- Fake reviews, authors, quotes, statistics or forum accounts.
- Mass pages made to catch similar searches (scaled content, doorway abuse).
- Bought or undisclosed mentions, paid placement without `rel="sponsored"`.
- Anything meant to manipulate generative AI responses in Search. Google counts that as spam.
The full policy list is in `seo`.

## Honesty
- No citation or recommendation promises.
- Say when a figure comes from a single study or a guess.

## Sources
- [AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Attribution and factuality](https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality)
- [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [Generative AI controls](https://developers.google.com/search/docs/fundamentals/gen-ai-controls)
- [Search Console generative AI update, 1 Dec 2026](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights)
- [Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization)
- [ChatGPT search help](https://help.openai.com/en/articles/9237897)
- [OpenAI crawlers](https://developers.openai.com/api/docs/bots), [Perplexity crawlers](https://docs.perplexity.ai/guides/bots), [Anthropic crawlers](https://support.claude.com/en/articles/8896518)
- [GEO study, arXiv](https://arxiv.org/abs/2311.09735), [Ahrefs AI SEO experiment](https://ahrefs.com/blog/self-promotional-content-ai-seo-experiment/), [Babel42 citations study](https://babel42.io/research/ai-assistants-citations-2026)
