# Review the render

Judge what is on screen, not what the code intends.

## Passes
1. Screenshot 375, 768, 1280 and 1920 px wide.
2. First screen at 1280 x 800: can a stranger say what this is and what to do, within a few seconds?
3. Keyboard only, start to finish.
4. Reduced motion on; then scripting off: the content is still there.
5. Force the states: loading, empty, error, long text, missing image.

Collect everything from one pass, fix it together, then look again. After three rounds on the same problem, stop and tell the user.

## Gates
| Gate | Pass means |
|---|---|
| System | colours, type and spacing come from tokens |
| Hierarchy | one focal point per screen, one primary action per flow |
| Composition | spacing groups what belongs together; section shapes vary for a reason |
| Type | few roles, readable measure, no clipped or orphaned headline |
| Colour and material | contrast holds on every surface; effects have a job |
| Truth | every number, quote and logo is real or labelled as sample |
| States | each control answers hover, focus, active, disabled |
| Motion and access | nothing needs motion, colour or a pointer to be understood |

## Slop check
Slop is a choice made by reflex, with no reason in the product. A technique alone (gradient, glass, serif, dark theme) is not a finding.

Look for clusters: interchangeable feature cards, a badge over every heading, the same radius and shadow on everything, glow behind nothing, vague headlines that fit any company, invented proof, decoration standing in for an image, numbered cards of equal weight, a wide empty column beside a form.

**Not done** until each sign present is fixed, or justified in one line that names a product reason. Write that list in the hand-back. The first screen must show the page's main visual idea without a supplied photo (type, a diagram, the working thing); an empty placeholder is not an image.

## Removal test
For each doubtful element:
1. What does it tell or let the visitor do?
2. Hide it. Is anything lost?
3. If nothing: delete it, done.
4. If something: can spacing, type or existing content do the job?
5. Only then restyle it.

Subtract before you replace. Stop before removing useful density or the product's character.

## Audit report
For a critique of finished work: findings only, change nothing.
- Each finding: where (selector, file and line, or screen region), what is wrong, the effect on the visitor, and whether it is a defect or a reflex pattern.
- Order: **P0** blocks the task, hides content or misleads; **P1** hurts understanding, trust or navigation; **P2** repeated pattern or inconsistency; **P3** small polish.
- Aim for 5-8 findings grouped by cause. No taste score, no guessing who made it.
- List what was not rendered or tested as unknown.
- Close with the one removal that would help most.

## Canvas and 3D checks
- Sharpness: pixel ratio capped as in the budget table in `effects-3d.md`; size renderer, post passes and render targets from the same logical size, and apply the ratio once.
- Pointer positions come from `getBoundingClientRect()`, not the window.
- Frame rate on a mid-range phone; rendering pauses offscreen and in hidden tabs.
- No WebGL, or a lost context: a still image and the full text remain.
- The headline stays readable over the busiest frame. If the effect competes, dim it or move less.
- Judging lighting or material: freeze time, keep the camera and capture size fixed, change one defect per round, compare with a saved baseline. A change that measures better but looks worse is reverted.

## Hand back
Say what was checked and at which sizes, what was not, and which facts or assets the user still needs to supply.
