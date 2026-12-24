# Layout and type

Starting values; a project's own tokens replace them. Arrangement inside one picture: `designer-composition`.

## Grid
| Grid | Use | Build | Phone |
|---|---|---|---|
| 12 columns | mixed marketing and product pages | max 1200 px, gap 24 px, side margin `clamp(20px, 5vw, 72px)` | one column, margin 20 px |
| Uneven pair (7/5 or 8/4) | a focal item with support | keep the same split down the page | focal item first |
| Single measure with margin | long reading | 60-72 characters, notes in a side track | notes move inline after their paragraph |
| Modular tiles | catalogues of equal things | `repeat(auto-fill, minmax(min(100%, 260px), 1fr))` | falls to one column by itself |
| Fixed rail and work area | app screens | rail 220-280 px, fluid content | rail becomes a drawer or bottom bar |

- Spacing steps: 4, 8, 12, 16, 24, 40, 64, 96 px. Space inside a group is smaller than space between groups.
- Past the container width, grow the margins, not the text.
- Use `minmax(0, 1fr)` for tracks that hold images or long strings.

## Frames
| Frame | Use | Rule | Phone |
|---|---|---|---|
| Page shell | a product feel, one object on a ground | one inset border around the whole page | drop the inset, keep the ground |
| Edge rails | editorial or technical pages | 1 px lines on the container edges, `pointer-events: none` | hide, or keep only if 16 px clear of text |
| Corner marks | marking a focal area | 4-8 px marks, on few blocks | fewer |
| Nested panel | a tool inside a page | at most two levels, each with its own job | inner level loses its border |
| Cut corner | a hard-edged family | one cut size per component size; border and focus ring on a wrapper so the clip keeps them | same |

A frame that groups nothing is decoration: delete it.

## Dividers, from quiet to loud
1. Space only.
2. Hairline at 10-20% ink, or the system's rule colour.
3. Change of ground between chapters.
4. A shaped edge taken from the subject (ridge, tear, fold), once or twice a page.

Edge fades: `mask-image` with solid stops near 12% and 88%; without mask support the content stays fully visible.

## Section shapes
Vary the shape when the content changes its job, not for variety's sake.

| Shape | Holds | Phone |
|---|---|---|
| Stage (full bleed) | the hero or one scene | separate crop or art; copy below if it covers the subject |
| Split | thing and its explanation | stack, thing first |
| Comparison | two real states | stack with repeated headings |
| Index list | many like items with little text | same, larger rows |
| Table | comparable facts | stacked records or a labelled scroll region |
| Sequence | ordered steps as a real `<ol>`, progress line optional | line on the left |
| Offset overlap | one tie between two chapters | remove the overlap |
| Sideways chapters | a tour with rest points, driven by normal scrolling | plain vertical sections |

Sideways and pinned scenes: never capture the wheel, and keep every chapter reachable by link and keyboard.

## Type roles
| Role | Size | Line height | Notes |
|---|---|---|---|
| Display | `clamp(2.5rem, 6vw, 5.5rem)` | 1.0-1.1 | 1-3 lines, `text-wrap: balance`, tracking 0 to -0.02em |
| Heading | 1.5-2.25rem | 1.15-1.25 | sentence case |
| Body | 1-1.125rem | 1.5-1.65 | at least 16 px for reading |
| Label | 0.8125-0.875rem | 1.4 | sentence case, no added tracking |
| Data | body size | 1.4 | `font-variant-numeric: tabular-nums` |

Dense app screens may run body at 13-15 px; inputs on phones stay at 16 px.

## Pairings
Choose a class of face by family, then a face that fits it. Load two families at most, plus mono only for code or data. Check the licence and language coverage.

| Voice | Display class | Body class | Look for | Examples |
|---|---|---|---|---|
| Warm and crafted | humanist sans | open sans | calligraphic joins, firm weight | Alegreya Sans with Atkinson Hyperlegible |
| Technical | narrow grotesk | plain sans | tabular figures, clear 0/O and 1/l | Sofia Sans Condensed with Red Hat Text |
| Literary | text serif with a display cut | the same serif | true italics, comfortable long reading | Brygada 1918 |
| Loud | very heavy display | sturdy grotesk | holds up at huge size | Dela Gothic One with Familjen Grotesk |
| Industrial | wide grotesk | neutral grotesk | a width range, squared shapes | Encode Sans Expanded with Schibsted Grotesk |
| Calm and open | light geometric | open sans | generous counters | Sora with Atkinson Hyperlegible |
| Friendly | rounded heavy | plain sans | legible when small | Baloo 2 with Red Hat Text |
| Working UI | system stack | system stack | nothing to download | system fonts |

- Compare 2-3 candidates on the real headline before choosing. The loaded skill's font rules win over these examples.
- Contrast comes from size and weight before a second family.
- `font-display: swap` with a fallback of similar width; reserve height so the swap does not jump.
- Test the longest real headline at 320 px and at 200% zoom.
