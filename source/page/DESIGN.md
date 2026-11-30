# Overview page: design plan

Subject: CCM Compass, a shared record of what business, transformation and IT have agreed.
Audience: business users, transformation, IT. Job: understand the idea in two minutes and want to try it.

## Tokens
- Paper #F6F7F9 (cool, from the product), Ink #172033, Slate #5A6577, Rule #DCE1E8
- Status colours carry meaning only: Agreed #0B6B5D, Proposed #9A5800, Open question #2B59C3, Mentioned only #5A6577
- Type: DM Sans only (the product's face). Scale 15 / 17 / 21 / 34 / 56 / 88, tight tracking on display sizes, tabular figures for IDs and dates.

## Layout concept
The page reads like the record itself: a narrow left-aligned reading column (max 680px) for words, with wide "exhibits" that break out to full width (video, comparison, steps, diagram). Ruled entries instead of boxed cards wherever content is a list.

```
[ headline ...................... ]
[ THE LIVING RECORD (one entry changing state, history building under it) ]
[ video exhibit, full width ]
[ question | today: scattered on a desk  /  compass: one entry ]
[ 1 ── 2 ── 3 ── 4 stepper line ]  [ wireframe ]
[ role tabs ] [ week as dated entries ] [ wireframe ]
[ ask compass: copilot-style panel ]
[ hub diagram: compass centre, three satellites ]
[ how we'll start: four steps on a rule ]
[ questions as ruled list ]
```

## The one bold thing
The hero entry: "Covenant data is out of scope for phase 1." It starts as Mentioned only, becomes Proposed, then Agreed, and its history (who, when, source) writes itself underneath. It plays once on load and replays on click. Everything else stays quiet.

## Review against generic defaults
- First draft had a big stat row in the hero; replaced with the living record because the label system is what's specific to this product.
- Dropped the card grid for steps, places and asks (SaaS-card kit); steps become a stepper line, places a diagram, FAQ a ruled list.
- No eyebrows, no all-caps labels, no middle-dot meta strings, no arrows on links, no monospace labels.
