# Motion

## Should it animate

Ask how often it's seen. Something used dozens of times a day gets little or no motion. Keyboard-initiated actions never animate. A checkbox, radio, switch or Swap Icon changed from the keyboard changes at once: its moving part drops its transition under `:focus-visible`, which only keyboard focus matches, so the tick draw, dot pop and thumb overshoot are the pointer's. A click on a control already focused from the keyboard skips too.

Restraint is the default. A component used every day gets one motion that explains a change, not several that decorate it. No blur-ins, no bounce on a surface or anything that travels far. An agent's live run is the exception, since each step arriving is what the reader is watching for. Its steps grow in and fade up from a 2px blur, and its clock counts ([Trace](components.md#trace)). `overshoot` is only for a small mark landing where it already almost is.

## Easing

| Token | For |
| --- | --- |
| `out` | Entrances and presses: moves at once, so it feels responsive |
| `inOut` | Things traveling across the screen, and the sidebar morphing in place: leave and arrive gently |
| `overshoot` | A small mark landing in place: a switch thumb, a radio dot |
| `ease` | Color and hover changes (the CSS keyword, no token) |
| `linear` | Constant motion: a spinner's turn, a shimmer's sweep (the CSS keyword, no token) |
| `crossfade` | One state replacing another in place: icons, text |
| `layout` | A surface changing size: leaves at once, settles gently |

Never `ease-in`: it delays the moment the eye is watching.

## Duration

| Token | For |
| --- | --- |
| `hover` | Color changes on hover |
| `press` | Scale on `:active` |
| `popover` | Small surfaces that open from a trigger |
| `popoverExit` | The same surfaces leaving, and submenus |
| `dialog` | A dialog and its backdrop |
| `chart` | A chart's marks moving to a legend change |
| `sidebar` | The sidebar opening to its full width |
| `sidebarExit` | The sidebar narrowing to its rail or out of view |
| `move` | Indicators and thumbs that travel |
| `crossfade` | Cross-fades between states |
| `layout` | A surface growing or shrinking to fit |
| `layoutExit` | A collapsible or an accordion panel shutting, and what turns with it (the accordion's chevron), on `out`: quicker than it opened, so the settle's tail doesn't read as stuck |
| `stagger` | The gap between siblings arriving one after another |
| `spin` | One turn of a spinner |
| `pulse` | One breath of a skeleton or an indeterminate bar |
| `shimmer` | One sweep of light across text still being worked on |
| `trickle` | One creep of the loading bar toward its end |
| `caretBlink` | One on-and-off of a drawn caret (Input OTP) |
| `confirm` | How long a confirmation (copied, saved) holds |
| `fallbackDelay` | How long an image may load before its fallback shows (a citation's globe) |
| `loadingDelay` | How long a load runs before the loading bar shows |
| `tooltipDelay` | Rest before a tooltip opens |
| `hoverCardDelay` | Rest before a hover card opens, the same as a tooltip's |

Interface motion stays at or under 300ms. A spinner, a pulse, a shimmer and the loading bar's creep are the exceptions: unhurried, so waiting reads as working, not urgent. A drawn caret's blink is one too, at a native caret's pace.

## Entrances

Never from `scale(0)` or full transparency in place. Start close to the final state (a few px of translate, a slight scale) with opacity, so the element arrives rather than appears. Popovers scale from their trigger via ui-sdk's `--transform-origin`. A dialog belongs to no trigger, so it scales from its own center (`motion.dialogScale`).

## Crossfades

When one state replaces another in place, both stay on screen and cross-fade, so there's never an empty frame. An icon arrives from `motion.crossfadeScale` and `motion.crossfadeBlur`, on transitions so a quick change back reverses. Prompt Input's Send and Stop are the exception: two buttons, so each keeps a stable accessible name, and a quick change back restarts the new icon instead of reversing. Text morphs instead ([Torph](https://torph.lochie.me), on `crossfade`): letters the old and new share slide into place, the rest fade, the width eases so what follows glides, and a number rolls by place value. A status change only fades color, on `ease` + `hover`.

`SwapIcon` and `SwapText` are these two as parts. The sidebar trigger's mark and a trace step trigger's marker are the crossfades that aren't a state change: each reveals its toggle while the trigger is pointed at, so it runs on CSS hover at `hover` speed, scaling from `motion.popoverScale` under `motion.crossfadeTextBlur`, rather than through `SwapIcon`.

## Layout animation

When content changes, the layout takes its new size at once and only the surface and content travel from the old size, with transforms and clipping, on `layout`. Anything measuring the layout (ui-sdk does, for a toast stack and a collapsible) then always reads the truth; animating `height` itself feeds the animation back into the measurement. The exceptions, a collapsible's height, an accordion panel's height, a trace step's and its content's height, a toast's height (ui-sdk's stack measures the content freely) and the sidebar's width, are in [components](components.md). Indicators (a progress fill, a tab's line) animate their width freely: nothing measures them.

## Reduced motion

Fewer and gentler, not none. Under `media.reducedMotion`, entrances keep their fade and drop the movement, and things that travel land instantly. Press feedback and reveals that don't move (a skeleton's breath) stay; a shimmer stops and its text shows plain. There is no global kill, so every animation that moves something says what it does under `media.reducedMotion`.
