# CCM Compass explainer: design spec (video-shotcraft, autonomous mode)

## Product brief
- Concept product: CCM Compass, a VS Code + Copilot extension that keeps one agreed record of requirements.
- Audience: business users, transformation and IT across CCM. Published with the overview page.
- Job: show the new way of working in about 3.5 minutes, narrated by the user's TTS voice.
- Example project: FAA (Financial Analysis Agents). People (Grace, Priya, Kasia, Wei) are illustrative.
- Data: all fictional. No client data, no real names beyond the user's own project names.

## Requirement to execution decisions
| Requirement | Decision |
|---|---|
| Narrated, ~3.5 min, user TTS later | Scene lengths follow the narration script; animation sits at the start of each scene, holds absorb any length change when the real audio arrives |
| No build effort/timeline, 4-week pilot, no model risk persona, no playbook mention | Enforced in script and visuals |
| Not a slideshow | Every scene gets one shot-card motion on live product UI, 2.5D page camera, dips between scenes |
| Remotion unavailable (installs off) | Same timing maths ported to a deterministic browser renderer (frame-indexed pure functions, Playwright capture, ffmpeg encode) |
| Audio | Narration (user, later) + cinematic SFX from the skill library + a low BGM bed; deliver with-BGM and no-BGM versions |

## Visual direction (chosen: "Clear desk")
Grown from the product's own tokens (the wireframes):
- Type: DM Sans, weights 400/500/600. Captions 56px.
- Colour: paper #F6F7F9, desk #E9ECF1, ink #172033, slate #5A6577, line #DCE1E8, accent green #0B6B5D (Agreed), amber #9A5800 (Proposed/flags), blue #2B59C3 (questions).
- Light: soft daylight; one spotlight moment (scene 4); no glints, no glow swarms.
- Motion personality (professional trust preset): main entrance ~21f, bezier(0,0,0.2,1), no overshoot except physical landings (y1 > 1).
Rejected: dark "command centre" (wrong for business audience), paper/ink serif (not the product's look).

## Function to shot mapping
| # | Function / beat | Shot card (demo) |
|---|---|---|
| 01 | Brand open | typography/blur-slide (BlurSlide.tsx) |
| 02 | Scattered requirements | camera/depth-layer-moves, multiplane (MultiplaneReal.tsx) |
| 03 | The rule | typography/marker-underline-title (MarkerUnderlineTitle.tsx) |
| 04 | Lives in VS Code Copilot | opening/spotlight-hero-card (SpotlightHeroCard.tsx) on the Compass panel |
| 05 | Four steps | ui-entrance/draw-svg-trace (DrawSvgTrace.tsx) |
| 06 | Idea drafted from plain words | interaction/ai-stream-response (StreamResponse.tsx) |
| 07 | Spec checked against policy, then approved | effects/scan-bracket-sweep (ScanBracketSweep.tsx) + approval stamp |
| 08 | Everyone informed | ui-entrance/list-stack-press (ListStackPress.tsx) + data/odometer-digit-roll (OdometerDigitRoll.tsx) |
| 09 | Ready check | ui-entrance/list-reveal (ListReveal.tsx) |
| 10 | Developer asks first | camera/cursor-flyover (CursorFlyover.tsx) |
| 11 | One home for everything | ui-entrance/integration-hub-map (IntegrationHubMap.tsx), flip + same-frame icons + same-frame pipes |
| 12 | How we'll start | data/timeline-travel (TimelineTravel.tsx) |
| 13 | Close | outro/outro-group-photo-launch (OutroGroupPhotoLaunch.tsx) |
Each card is used once. Dips to paper (6f) between scenes.

## Sound
- SFX vocabulary: whoosh (camera), impact (landings), riser → impact → sparkle (close), marker/pen for the underline, soft clicks for real button presses.
- BGM: low bed under narration (0.10), faded in/out; no-BGM version from the same timeline.
- Captions double as the narration script and stay on screen (56px).
