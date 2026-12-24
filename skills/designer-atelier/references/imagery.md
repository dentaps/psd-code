# Imagery

Where each thing sits inside a picture: `designer-composition`.

## Sourcing, in this order
1. The user's own photos, screenshots and artwork.
2. Captures of the real product.
3. Licensed or openly licensed work; keep the source and licence next to the file.
4. Art made for this page (SVG, rendered or generated), labelled where a viewer could take it for fact.
5. A plain, visibly empty slot with a note of what is needed.

Never pass off generated or stock people as customers or staff. Never invent logos, screenshots of results, awards or press.

## Photos
- One treatment across a page: same light, temperature and crop logic.
- Text goes on a calm area or a local shade, checked against the brightest pixel behind it.
- AVIF or WebP, `srcset` and `sizes`, width and height set. Hero loads eagerly with high priority, the rest lazily.
- Under 200 KB for a typical hero on a phone.

## Illustration styles
Choose one per product and write its rules down (line, fill, shadow, proportion, two or three colours plus ink).

| Style | Looks like | Suits |
|---|---|---|
| Flat shape | no outlines, simple planes, one fold highlight | business onboarding |
| Outlined character | even dark line, big gesture, one prop | success and empty states |
| Loose ink | varied brush line, fills slightly off | errors, editorial asides |
| Isometric diorama | objects on one base, shade by face | systems and workflows |
| Line interior | thin single-weight rooms, few accents | work and service scenes |
| Grain paint | soft shapes with fine noise | seasonal, storytelling |
| Halftone print | one line colour, tones as dots | editorial, zine |
| Badge | one bold object, locked wordmark | clubs, releases |

Check hands, feet and faces at display size. Draw with SVG when the shapes are simple; if it looks crude, use a real image instead.

## Icons
One family, one weight, one grid (usually 24 px), drawn to the text's optical size. Pair with words unless the symbol is universal. No emoji as icons. Decorative icons are hidden from assistive tech; icon-only buttons have a name.

## Texture
| Effect | Use | Reduced motion | No JS or no WebGL | Limit |
|---|---|---|---|---|
| Static grain or paper | material for one family | same | CSS or tiled image, same | tile under 20 KB; never over body text |
| Animated grain | rarely, a film mood | still | still tile | one layer, small canvas, 12-24 fps |
| Halftone or dither | print look on images | same | pre-processed image | process at build time |
| Progressive blur at an edge | scrolling under a header | same | solid fade | 4 blur layers at most |
| Moving illustration | one signature | final pose | static SVG | under 150 animated nodes |
| Background video | real footage that earns it | poster | poster | muted, under 3 MB, pause control, not on data saver |

## Alt text
- Say what the image tells here, not that it is an image.
- Decorative: `alt=""`.
- A chart or diagram: the finding in the alt, the data or a description nearby.
- Words inside an image also appear as text.
- Label generated or sample imagery where it could mislead.
