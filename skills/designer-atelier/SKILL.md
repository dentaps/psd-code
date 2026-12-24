---
name: designer-atelier
description: Turn a brief into one specific visual direction (style, layout, type, motion, 3D, imagery) and build it to the bar of the `hallmark` and `impeccable` skills. Use for a new page or site, a redesign, app screens, design polish, a landing page or hero, WebGL or 3D scenes, art direction, or when a design "looks generic" or "looks AI made".
---
# Atelier

This skill chooses the direction. A quality skill (`hallmark` or `impeccable`) holds the floor and runs the build flow. To arrange the hero or key art, use `designer-composition`.

## 1. Read the project first
Design system, tokens, `DESIGN.md`, components, fonts, real content, screenshots. What exists wins over any style here.

## 2. Route
| Task | Load | Direction step |
|---|---|---|
| New page or site | `hallmark` | yes |
| Redesign of existing UI | `impeccable`, asked for the redesign in plain words | yes |
| Refine, audit or animate existing UI | `impeccable` with the matching command | only if the look changes |
| App screen (dashboard, settings, tool), new or existing | `impeccable` | short: no signature moment unless asked |
| Small fix (one element, one named defect) | `impeccable` with the one matching command, or a plain request | no, and no references |

- Commands by need: `shape` (plan first), `audit` or `critique` (report only), `polish`, `layout`, `typeset`, `colorize`, `animate`, `bolder`, `quieter`, `adapt` (screen sizes), `harden` (states and edge cases), `optimize` (speed).
- Load ONE of the two per task. Each carries a whole workflow and they disagree in places.
- The user names one: use that one. `hallmark` works on an existing design only when named (`/hallmark redesign <path>`, `/hallmark audit <path>`).
- Hand `hallmark` your direction as a custom one, so it does not pick its own theme.
- `hallmark` missing for a new page: use `impeccable`. `impeccable` missing for existing UI: use the fallback checklist, unless the user names `hallmark`.
- Neither installed: say so, then use the fallback checklist.

## 3. Direction
Read `references/direction.md`. Settle one visual thesis, one style family, one signature moment. If the brief leaves the look open, offer 2-3 distinct directions with your recommendation. A clear brief skips the offer.

## 4. Load only what the direction needs
| File | Load when |
|---|---|
| `references/direction.md` | choosing or writing the direction |
| `references/styles.md` | picking a style family |
| `references/layout-type.md` | grid, frames, section shapes, type |
| `references/motion.md` | anything moves |
| `references/effects-3d.md` | WebGL, canvas or 3D |
| `references/imagery.md` | photos, illustration, icons, texture |
| `references/review.md` | before handing back, or for an audit |

## 5. Build
Hero first, look at it, then the rest. Real content only; a missing fact stays missing and is listed for the user.

## 6. Review
Render at 375, 768, 1280 and 1920 px, look, fix, look again. The loaded skill's checks run too, and then the slop check in `references/review.md`, read in full: done means it passes.

## Precedence
1. The user's brief
2. The existing design system
3. Hard rules of the loaded skill
4. Style recipes here

No level allows invented metrics, testimonials, logos, reviews or people, or removes keyboard focus and reduced-motion handling.

| Clash | Settled |
|---|---|
| A style wants small tracked capitals above headings | Leave them out, unless level 1 or 2 has them |
| Glass, glow, gradients | Only as the committed style's material, never as decoration |
| Gradient-filled text, purple-to-blue | Not by default; only when level 1 or 2 asks |
| Smooth scrolling | Optional; one engine at most; off under reduced motion |
| Style recipe against the loaded skill's ban | The ban wins; keep the idea, change the means |
| Two recipes disagree | The chosen family's recipe wins |

## Fallback checklist (no quality skill)
- Contrast: body text 4.5:1, large text and control edges 3:1.
- Focus: every control is reachable by keyboard with a visible ring.
- Motion: reduced-motion shows the finished state.
- Overflow: no sideways scroll at 375 px; long words wrap.
- States: hover, focus, active, disabled, loading, empty, error.
- Content: real, or plainly labelled as sample.
- One focal point per screen, one primary action.
