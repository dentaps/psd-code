# Direction: from brief to one plan

## Pin down five things
1. **Audience:** who arrives, and what they already know.
2. **Action:** the one thing they should do.
3. **Feeling:** one word, sharper than "modern" or "clean" (hushed, urgent, generous, exact).
4. **Material:** what can truly be shown: product screens, photos, numbers, quotes with names.
5. **Limits:** brand, stack, devices, deadline, performance.

Read the project before asking. Ask what is still open in one message. If nobody can answer, infer, and state each guess in one line. Facts are never inferred.

## The visual thesis
One sentence that rules out other designs:

`{Page} should feel like {a concrete thing from the subject's world}, so that {audience} {does the action}.`

Good: "The booking page should feel like a well-kept appointment diary, so that a first-time client trusts the slot." Weak: "a sleek modern site" (rules out nothing).

Take the concrete thing from the subject, not from design fashion: its tools, documents, places and materials.

## Style family and signature
- Pick one family from `styles.md`. Borrow at most one trait from another.
- Name one **signature moment**: the thing a visitor would describe afterwards. It must come from the content (a working sample, a real before/after, one scene that answers to scrolling).
- Everything else stays quieter than the signature.

## Offering directions
Offer 2-3 when the look is open. They must differ in structure and signature, not only in colour.

| Field | Each direction states |
|---|---|
| Name | two or three plain words |
| Thesis | the sentence above |
| Layout | how the first screen is arranged |
| Type and colour | roles, not a long list |
| Signature | the one moment |
| Cost | assets needed, build effort, performance risk |

End with your recommendation and why, in one line.

## Reading a reference
When the user supplies a screenshot or a link, write down:
- grid and margins, and where the eye goes first
- type roles and the size jump between heading and body
- colour by job (ground, ink, accent, rule), and how much of the screen each takes
- density, corner shape, borders, shadows, material
- what moves, when, and how fast

Carry over the principle. Do not copy brand marks, images, wording or a whole layout. Say which parts you took and which you replaced. A small crop hides spacing and proportion, so ask for the whole screen or capture it yourself.

## Design spec
Write it before building; keep it short. With an existing system, fill in only what changes.

```
Thesis:
Family (and the one borrowed trait):
Signature:
Sections in order, each with its one job:
Grid and container:
Type roles (display, body, label) and scale:
Colour roles (ground, ink, muted, rule, accent):
Spacing steps, radii, borders, shadows:
Imagery (source of each asset):
Motion (what, trigger, duration, reduced-motion result):
Phone arrangement:
Not doing:
```

No system yet: define type roles, spacing rhythm, colours, radii, borders, shadows, icons and motion as tokens first, then polish.

## Section order by page type
Start from these, then cut what has no real content.

| Page | Order | Watch |
|---|---|---|
| Single offer | promise and action, proof, how it works, detail, objections, action again | one offer, one primary action |
| Product or software | the product doing its job, steps (input, result, user's check), detail, action | label sample data; never fake speed |
| Portfolio or studio | one strong work, projects as chapters, then the studio | work readable without hover |
| Booking or service | what and where, the offer, real availability, booking states | design the taken-slot and failed-payment cases |
| Pricing | plain headline, up to three plans with one marked, limits shown, questions | no hidden fees; stacked on phones |
| Long story | 5-7 beats, one final action | normal scrolling still tells it |

## Generated mockups and images
- Write the prompt as a spec: purpose, frame size, layout, type, colour and material, imagery, exact words, exclusions.
- Lock the system, then change one thing per round so you know what caused the difference.
- Generated lettering is often wrong: make art without text, set the type in code.
- One clear image per section beats a crowded board. Redo an unclear one instead of cropping it.
- A mockup is a proposal, not proof. If none could be made, say the direction is untested.
