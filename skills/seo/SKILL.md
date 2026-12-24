---
name: seo
description: Audit and improve how public web pages are found in search and AI answers, inside search engine spam policies. Use for ranking, indexing, keywords, site structure, structured data, local listings or "why is this page not showing".
---

# SEO

For public pages. Not for internal apps or paid ads.

Policy limits beat tactics. Before a strategy or link job, reread the first two pages under Sources; where they differ from this file, they win.

## Flow
1. Run `seo-checker` (`psd-code:seo-checker` in Claude Code) on the site, then read the site and any Search Console export the user gives.
2. Fix crawl and index blockers.
3. Intent map, one main intent per URL (`references/keywords.md`).
4. Page content.
5. Links and redirects.
6. Structured data.
7. Measure normal search here; AI answers go to `seo-ai`.

Report each finding as **problem, evidence (`file:line` or URL), fix, impact**.

## Page checklist
**Index**
- Search Console indexing report; correct status codes; broken links and 404s.
- Redirect a 404 only to a close replacement, otherwise leave 404 or 410.
- `robots.txt` and `noindex` do not fight: a blocked page cannot show its `noindex`.
- Canonical, sitemap, hreflang if multilingual, no orphan pages.
- Main content is in the rendered HTML; mobile has the same content as desktop.

**Page**
- Descriptive URL and breadcrumbs.
- Unique title and description. Important words first; 50-60 characters is a display habit, not a Google rule.
- One clear H1 and ordered headings, for readers and screen readers; neither is a ranking rule.
- Images with honest alt text; works on a phone.
- Core Web Vitals: LCP 2.5 s, INP 200 ms, CLS 0.1.
- Structured data that matches what is visible.

**Content**
- Original, answers the intent, something only this site can say.
- One page per intent; merge thin or overlapping pages.
- Real author with real credentials. E-E-A-T is not a score or a tag; never invent a bio.
- Repeated content inside a site is untidy, not a penalty. Copying other sites is the policy problem.

**Reach**
- Internal links to important pages.
- Topics with real demand and realistic competition. Search volumes come from the user's tools; if missing, say so.
- Links earned by quality.

## Tactics
| Tactic | Do | Limit | Check |
|---|---|---|---|
| Topic map | one page per real need | never one per wording or city (scaled content, doorway) | each URL has its own intent |
| Earned links | original data, tools, real partners | no tiered or ranking-driven links; paid or gifted ones get `rel="sponsored"` or `nofollow` | where each link came from |
| Content clusters | hub and detail pages, descriptive link text | no orphans | every page reachable from its hub |
| Visual support | useful images beside the text they explain | no keywords packed into alt text | alt reads naturally aloud |
| Self-contained passages | answers that stand on their own | no chopping text up for AI | a section makes sense alone |
| Entity consistency | same facts on real profiles and in markup | no fake profiles or mentions | names and details match |
| Pruning | improve, merge or `noindex` before deleting | judge by traffic, links and use, not length; deleting needs the user's yes | export before and after |
| 301 redirects | one hop to the closest match | never all to the home page; no bought expired domains | crawl the old URLs |
| Plain statements | specific who, what, where sentences | not a ranking trick; no rewriting for machines only | a reader can quote it |
| Publishing pace | publish when there is something useful | no page quotas, no fake date changes | each page passes the content list |

## Hard stops
If asked for one of these, name the policy it breaks and offer the allowed way.
- **Cloaking:** engines and visitors see different content.
- **Doorway abuse:** near-copies made to catch similar searches.
- **Expired domain abuse:** buying an old domain for its standing.
- **Hacked content:** anything placed without permission.
- **Hidden text or links:** there for engines, not people.
- **Keyword stuffing:** unnatural repetition or lists.
- **Link spam:** links made mainly to move rankings, either direction.
- **Machine-generated traffic:** automated queries to Google, so no rank scraping.
- **Malicious practices:** malware, unwanted software, back button hijacking.
- **Misleading functionality:** promising a tool or content that is not there.
- **Scaled content abuse:** many low-value pages, however they were made.
- **Scraping:** others' content republished for rankings.
- **Site reputation:** third-party pages hosted mainly to borrow a site's standing.
- **Sneaky redirects:** sending people somewhere they did not ask for.
- **Thin affiliation:** merchant copy with affiliate links and nothing added.
- **User-generated spam:** unmoderated junk in comments, forums or uploads.

Trying to manipulate AI answers in Search counts as spam too.

## Structured data
- JSON-LD that describes what a visitor can see on that page, with all required properties.
- Only types in Google's gallery can earn a rich result, and none is guaranteed. Validate with the Rich Results Test.
- FAQ rich results ended in May 2026. Write FAQs when visitors need them.
- No invented reviews or ratings.

## Local business
- Local results rest on relevance, distance and prominence.
- One profile per business, its real-world name with no added keywords, a real address (no P.O. box or unstaffed virtual office) or a service area, the right category, current hours.
- Reply to reviews. Never buy or invent them.
- Same name, address and phone on the site, with matching `LocalBusiness` data.
- A city page only where there is something real and different to say.

## AI answers
Hand over to `seo-ai` (`psd-code:seo-ai` in Claude Code). It covers access, questions, tactics, crawler rules and measuring for AI answers.

## Honesty
- No ranking or citation promises.
- No invented reviews, authors, numbers or dates.
- AI-written text is fine after a real fact check and with real added value.

## Sources
- [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Using generative AI content](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content)
- [Generative AI controls](https://developers.google.com/search/docs/fundamentals/gen-ai-controls)
- [Structured data gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery)
- [Structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- [Local ranking](https://support.google.com/business/answer/7091) and [Business Profile guidelines](https://support.google.com/business/answer/3038177)
