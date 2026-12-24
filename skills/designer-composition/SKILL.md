---
name: designer-composition
description: Decide how a picture or a page's main view is arranged before anything is drawn or coded. Use for hero sections, key art, illustrations, image or video prompts, posters, slides, cropping a supplied photo, or when something "looks flat", "looks unbalanced" or "I don't know where to look". Not for tables, forms or dense app screens.
---
# Composition

Arrange first, render second. `designer-atelier` picks the look; this skill picks the arrangement. Numbers are guidance, not law: the brief and an existing design system win.

## Flow
1. Name the ONE subject and the ONE feeling.
2. Pick one main principle, at most one supporting.
3. Write the guide geometry, positions in % of the frame (x from left, y from top).
4. Place subject, text and empty space on it.
5. Build or prompt, then run the check below on the render.

## Picker
| Goal | Principle |
|---|---|
| Awe | Scale contrast |
| Tension, balance with room to breathe | Rule of thirds |
| Movement | Leading diagonal |
| Comparison | Double frame |
| Rhythm | Repetition |
| Recognition | Silhouette |
| Direction | Leading gaze |
| Intimacy | Shallow focus |

## Eight principles

### 1. Scale contrast
- **Effect:** the viewer feels how large or small something is. **Use:** awe, ambition, risk. **Avoid:** when the small thing is what they must inspect.
- **Geometry:** big mass 60-90% of frame height, small subject 5-10%, at least 1:6, with clear space around the small one.
- **Picture:** a lone climber under a rock face. **Web:** a full-bleed giant visual with one small person or product and a short headline in the calm area.
- **Mistake:** a 1:2 difference, which reads as an accident.

### 2. Rule of thirds
- **Effect:** calm tension, the eye has somewhere to travel. **Use:** most single subjects. **Avoid:** formal symmetry, ceremony, a single centred product.
- **Geometry:** lines at 33% and 67% both ways; put the focal detail (an eye, not the whole body) on a crossing, horizon on a line.
- **Picture:** a lighthouse on the right line, open sea to its left. **Web:** text column in the left half, focal point at x 67%, y 33%.
- **Mistake:** putting things near a crossing, or on all four.

### 3. Leading diagonal
- **Effect:** motion and progress toward a destination. **Use:** journeys, growth, sport. **Avoid:** quiet, trust-first content.
- **Geometry:** one line from about (5, 85) to (80, 25), 25-40 degrees, ending on the subject.
- **Picture:** a jetty running up to a moored boat. **Web:** staggered steps or an angled image edge that ends at the call to action.
- **Mistake:** the line leaves the frame or ends on nothing.

### 4. Double frame
- **Effect:** the viewer compares two states. **Use:** a real two-sided story: before/after, us/them, day/night. **Avoid:** as a default split, or when one side is filler.
- **Geometry:** two equal boxes, each 38-42% wide, gap 8-12% that is plainly darker or emptier; match subject height and eye line.
- **Picture:** the same desk at 9 am and at midnight. **Web:** two equal panels with parallel headings; stack in reading order on mobile.
- **Mistake:** unequal content, so one side looks like the leftover.

### 5. Repetition
- **Effect:** rhythm, and a sense of many. **Use:** series, teams, process, abundance. **Avoid:** when one item must stand alone.
- **Geometry:** 3-5 copies of one shape, equal size, offset 12-20% each; optionally break exactly one.
- **Picture:** paper boats drifting in a row, one red. **Web:** equal cards or a layered stack; the broken one is the recommended plan or the current step.
- **Mistake:** copies that almost match, or two breaks.

### 6. Silhouette
- **Effect:** the shape is recognised at once. **Use:** posters, thumbnails, gesture and identity. **Avoid:** when face, texture or interface detail matters.
- **Geometry:** bright shape behind the subject, 40-60% of frame height; horizon at y 70-80%; subject near-black with gaps between limbs and objects.
- **Picture:** a cyclist against a lit shop front. **Web:** a flat dark figure or SVG over a pale field, headline in the sky above.
- **Mistake:** overlapping shapes that merge into a blob.

### 7. Leading gaze
- **Effect:** viewers look where the figure looks. **Use:** sending attention to a headline or action. **Avoid:** when no target exists; a straight-to-camera face holds the eye instead.
- **Geometry:** eyes at y 30-40%, one line from them to the target; at least twice as much space ahead of the face as behind it.
- **Picture:** a child on the left watching a kite upper right. **Web:** the person faces the headline or button, never off the page; mirror the layout, not a photo with text or a real person's asymmetry.
- **Mistake:** looking out of the frame, taking the viewer along.

### 8. Shallow focus
- **Effect:** closeness, everything else drops away. **Use:** craft, detail, one person. **Avoid:** data, comparisons, places where the setting is the point.
- **Geometry:** one sharp circle 25-35% of frame width on a third or centre; all outside soft, fading with depth.
- **Picture:** one sharp key in a drawer of blurred ones. **Web:** blur or dim the background layer only (CSS `filter: blur(8px)` or a pre-blurred image), never the text.
- **Mistake:** two sharp areas, or blur that looks like a loading error.

## Prompt pattern for generated images
`{subject} at {x}% x, {y}% y; {main principle, as geometry}; {area} left empty and plain for text; {light direction and quality}; {foreground, subject, background depth}`
Describe the look in plain words. No artist names.

## Responsive
A crop breaks composition. Choose the focal point, then give mobile its own arrangement: `object-position` if the crop keeps it, an art-directed `<picture>` source if not. Recheck at 375 px wide.

## Check on the render
- Squint or blur it: the subject is found first.
- Grayscale: the subject still separates from the background.
- The line or gaze ends on something that matters.
- Text sits off the subject and is readable.
- One main principle shows, not five.
Fail one: change the geometry, not the decoration.
