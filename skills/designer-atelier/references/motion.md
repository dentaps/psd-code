# Motion

Motion explains a change or delivers the signature moment. Otherwise leave the thing still.

## Ground rules
- One authored moment per page. Do not repeat the same entrance on every section.
- Content is visible by default. Hide it for an entrance only after the script that will show it is running.
- Animate `transform` and `opacity`; short `filter` or `clip-path` moves only if they stay smooth on a phone.
- One motion library at most. CSS first.
- Under `prefers-reduced-motion: reduce`, show the finished state.
- Stop loops offscreen and in hidden tabs.

```js
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!calm.matches && window.IntersectionObserver) {
  const watcher = new IntersectionObserver(seen => {
    for (const { isIntersecting, target } of seen) {
      if (!isIntersecting) continue;
      target.classList.add('in');
      watcher.unobserve(target);
    }
  });
  for (const node of document.querySelectorAll('.reveal')) watcher.observe(node);
  document.documentElement.classList.add('can-reveal');
}
```
```css
.can-reveal .reveal { opacity: 0; transform: translateY(16px); }
.can-reveal .reveal.in { opacity: 1; transform: none; transition: opacity .5s ease-out, transform .5s ease-out; }
```

## Timing
| What | Duration | Easing |
|---|---|---|
| Press, toggle, hover | 100-200 ms | ease-out |
| Menu, popover, toast | 180-280 ms | ease-out in, ease-in out, exit shorter |
| Panel or view change | 250-400 ms | ease-in-out |
| Section entrance | 450-700 ms | `cubic-bezier(.2,.7,.2,1)` |
| Hero sequence | under 1.4 s in total | same |

Stagger 40-80 ms, and cap the whole group near 400 ms. No bounce unless the style family is playful.

## Entrances
| Effect | Reduced motion | No JS | Limit |
|---|---|---|---|
| Fade and rise on scroll into view | static | static | one shared observer; run once |
| Words or lines rising from a mask (short headlines) | static text | static text | under 12 words; the full sentence stays readable to assistive tech |
| Image wipe or mask open | image shown | image shown | 2 per viewport; space reserved first |
| Drawn line or path | drawn | drawn | one SVG, under 50 paths |

## Scroll
| Effect | Reduced motion | No JS | Limit |
|---|---|---|---|
| Parallax | off | off | under 5% of the viewport; 2 layers on phones |
| Progress fill on an ordered list | reached steps shown at once | plain list | `scaleY` only; one passive listener |
| Scrubbed sequence (frames or video) | 3-5 stills in order | the same stills | under 4 MB on phones; poster first |
| Pinned scene with changing states | stacked sections | stacked sections | at most 3 viewport heights of pin |
| Smooth scrolling | off | native | one engine; keyboard and anchor behaviour unchanged |

Never trap the wheel. Scrolling back restores the earlier state, and a deep link lands on a finished one.

## Pointer
| Effect | Reduced motion | No JS | Limit |
|---|---|---|---|
| Hover lift or image scale | colour or border change only | CSS still works | 2-6 px, scale to 1.03 |
| Light that follows across card borders | plain border | plain border | one update per frame; off on touch |
| Magnetic button | off | off | under 8 px of pull; fine pointers only |
| Trail or custom cursor | off | system cursor | under 30 particles; never hide the real cursor |

Touch and keyboard get the same information without hover.

## Choreography and ambient
- Order by meaning: context, subject, action. The action is usable before the sequence ends.
- A second click or scroll during a sequence skips to its end.

| Effect | Reduced motion | No JS | Limit |
|---|---|---|---|
| Shared-element change between views | instant swap | normal navigation | under 400 ms |
| Ambient drift, grain or particles | still frame or removed | static background | one layer; 30 fps is enough; pixel ratio capped as in `effects-3d.md` |
| Looping marquee | wrapped static row | static row | pause control if it runs over 5 s |

## Check
Record the page once. If a moment cannot be described in a sentence ("the plan folds into the product"), cut it.
