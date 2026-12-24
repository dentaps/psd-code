---
name: designer
description: Entry point for broad design work: a new page, site, app or redesign, a landing page, a brief that needs a visual direction, or "make this look good". Routes to the specific design skills. Leave narrow requests (one picture, one 3D effect, one SEO question) to those skills.
---
# Designer (suite)

This skill holds no design rules of its own. For each step, invoke the named skill (`psd-code:<name>` in Claude Code, `<name>` or `skills/<name>/SKILL.md` elsewhere) and follow it.

Small requests: pick one, do not run the chain.

| Request | Call |
|---|---|
| Visual direction, restyling or polishing one screen or component, or a "looks generic" review | `designer-atelier` |
| One picture, hero, key art, poster, crop | `designer-composition` |
| 3D scene that looks flat or fake | `designer-rendering` |
| Why a page does not rank, page or site SEO | `seo` |

Broad requests, in order:
1. `designer-atelier` – direction, always first.
2. `designer-composition` – hero, key art, any single picture.
3. `designer-rendering` – only for 3D that should look real.
4. Build and review through `designer-atelier`.
5. `seo` – offered for public pages, once the design holds up.

Clash order when sources disagree: the user's brief > the existing design system > `designer-atelier`'s precedence.

Rules:
- Update the named skill, not this file.
- Do not copy the other skills' content here.
