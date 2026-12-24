# 3D and canvas effects

## Is it worth it?
Use 3D when the visitor learns something from depth, rotation or space: the shape of a product, how parts fit, a place to move through. If a photo, video or SVG says the same, use that. One dominant effect per page.

## Scene types
| Scene | Use | Reduced motion | No WebGL or no JS | Limit |
|---|---|---|---|---|
| Single object, drag to turn | product form | still pose; turn by buttons in steps | product photo | under 100k triangles; drag needs a button path |
| Exploded or assembly view | how it works | finished and exploded stills | the two stills with labels | under 40 moving parts |
| Scroll-driven camera tour | places, stories in space | cut between composed views | ordered images with the same text | 4-8 stops; text in real HTML |
| Ambient field (particles, waves, mesh) | mood behind a hero | one frame | CSS or image background | one draw call group; low contrast under text |
| Surface effect (water, sky, light shafts) | a scene that depends on it | frozen time | rendered still | half-resolution passes first |
| Relit or layered still image | depth from a flat picture | fixed light | the picture | small camera or light range only |

## Loading
1. HTML, headline, action and a poster image render first.
2. Load the 3D code and assets when the canvas is near the viewport.
3. Fade to the live scene once its first frame is ready; keep the poster on failure or timeout (about 8 s).
4. Compress geometry and textures. Aim under 3 MB for the hero on phones.
5. Reserve the canvas box so nothing shifts.

## Budgets (starting points; measure on a real mid-range phone)
| | Phone | Desktop |
|---|---|---|
| Triangles on screen | 200k | 800k |
| Draw calls | 70 | 200 |
| Shadow-casting lights | 1 | 2 |
| Pixel ratio | 1.5 | 2 |
| Texture side | 1024 | 2048 |

If frames drop, give up in this order: post effects, shadow size, pixel ratio, particle count, geometry.

## Running
- One render loop and one camera owner at a time.
- Render on demand when nothing moves; pause offscreen and in hidden tabs; clamp large time steps.
- Damp with `1 - Math.exp(-rate * dt)` so speed does not depend on frame rate.
- On unmount, dispose geometry, materials, textures and targets. Handle a lost context by showing the poster.
- Dragging the canvas must not block page scroll on touch until the visitor opts in.
- Canvas content that matters also exists as text or controls in the page.

For realistic materials, lighting and rendering, use `designer-rendering`.
