# Daymark — Product Requirements Document

**Status:** Draft for approval  
**Version:** 0.1  
**Date:** 2026-07-28  
**Product:** Cross-browser WebExtension  
**Working title:** Daymark

## 1. Product summary

Daymark is a local-first browser extension that makes the remaining usable time in a day impossible to ignore without becoming noisy or punitive.

It combines:

- a live day countdown;
- a separate work/focus-window countdown;
- a flexible daily to-do list;
- an optional high-impact new-tab clock;
- a short, deliberate interruption before opening user-selected distracting sites;
- a compact toolbar badge and restrained time-based reminders.

The product is not another task manager. Its job is to create accurate time awareness at the exact moments when attention is likely to drift.

## 2. Product thesis

People procrastinate partly because the cost of “just a few minutes” is invisible. A countdown converts an abstract day into a concrete, continuously shrinking resource. The intervention works best when it is:

1. visible at natural browser checkpoints;
2. personalized to the user’s actual schedule;
3. fast enough to never feel like software overhead;
4. firm without shame, surveillance, or forced blocking.

## 3. Goals

### Primary goals

- Make remaining day and focus time legible in under one second.
- Interrupt automatic visits to selected distracting sites.
- Help users protect their most important daily to-dos.
- Feel exceptionally polished, focused, and trustworthy.
- Work offline and keep personal activity data on-device.
- Support Chrome, Edge, Brave, and Firefox through shared WebExtension code plus browser-specific manifests where needed.

### Success outcomes

- Users open or encounter Daymark at least three times per active day.
- At least 30% of distraction intercepts result in leaving the destination.
- At least 40% of activated users retain the extension after 14 days.
- At least 50% of weekly active users complete one daily commitment per day.
- New-tab rendering reaches interactive state in under 150 ms on a typical modern laptop.
- The countdown never drifts by more than one second while its surface is visible.

## 4. Non-goals

- Full calendar, project, habit, or task management.
- Permanent or impossible-to-bypass website blocking.
- Employee monitoring, productivity scoring, or cloud activity tracking.
- Social feeds, streak guilt, leaderboards, or gamification.
- AI coaching in the first release.
- Mobile-browser support in the first release.
- Accounts, subscriptions, or cross-device sync in the MVP.

## 5. Target user

### Primary persona: self-directed knowledge worker

A student, founder, creator, developer, or remote worker who spends much of the day in a browser. They know which sites derail them but find conventional blockers too aggressive and ordinary timers too easy to forget.

### Core job to be done

> When I am about to drift into automatic browsing, show me what the choice costs in the context of today so I can make a deliberate decision.

## 6. Product principles

1. **Time first.** Every surface answers “how much usable time remains?” before anything else.
2. **One dominant decision.** Each view has one visual focal point and one obvious next action.
3. **Friction at the right moment.** Normal use stays instant; distraction gets a five-second pause.
4. **Firm, never moralizing.** Copy describes time and choice. It never labels the user lazy or unsuccessful.
5. **Local by default.** Schedules, habits, blocked-site lists, and usage events remain in browser storage.
6. **Quiet polish.** Hierarchy, spacing, typography, and motion create quality; decoration does not.
7. **Graceful escape.** Users can always continue, disable a rule, or pause interventions.

## 7. Scope and release strategy

### MVP

- First-run setup.
- Day countdown.
- Focus-window countdown.
- Day-window percentage ring or rail.
- Daily to-dos with no fixed item limit.
- Popup UI.
- Optional new-tab override.
- Configurable distraction interceptor.
- Hourly toolbar badge.
- Schedule-aware notifications.
- Local settings and daily reset.
- Light, dark, and system appearance.
- Chrome/Edge/Brave and Firefox packages.

### Post-MVP

- Schedule profiles by weekday.
- Temporary focus sessions.
- Gentle weekly reflection using local aggregate data.
- Import/export settings.
- Optional cross-device sync with explicit consent.
- Browser-specific store listing optimization.

## 8. Core experience

### 8.1 First-run setup

The user completes setup in under 60 seconds.

1. **Set day window:** choose start-of-day and intended bedtime/day end.
2. **Set focus window:** choose work start and work end; default to weekdays.
3. **Choose intervention sites:** select common presets or add domains.
4. **Choose surfaces:** enable new tab, badge, and notifications separately.
5. **Write today’s to-dos:** optional; may be skipped.

Defaults should be useful but never silently grant host or notification permissions. Permission prompts appear only after the user enables the feature that needs them, with a plain-language reason first.

### 8.2 Popup

The popup is the compact command center.

#### Information order

1. Current phase label: `FOCUS WINDOW`, `PERSONAL TIME`, or `DAY COMPLETE`.
2. Primary remaining-time value: `02:14:37`.
3. Human label: `until focus ends at 5:00 PM`.
4. Day progress rail with `68% used · 32% left`.
5. Daily to-dos.
6. Secondary day/focus countdown.
7. Minimal footer actions: pause, settings.

#### Required interactions

- Check or uncheck a commitment inline.
- Edit a commitment without opening settings.
- Switch the hero between day and focus countdown.
- Pause intercepts for 15 minutes, 1 hour, or until tomorrow.
- Open full settings.

The popup keeps controls fixed at 360 × 520 px while the to-do region scrolls when needed.

### 8.3 New-tab experience

New tab is opt-in and intentionally more cinematic than the popup.

#### Layout

- Full-viewport solid surface.
- Primary countdown centered slightly above the optical midpoint.
- Phase and target time above it.
- Thin day-progress rail beneath it.
- To-dos in a quiet, scrollable lower region.
- Current time/date and settings access at the edges.

The browser address bar receives focus as usual. Daymark must not imitate the browser’s native new-tab design or add search UI that competes with the address bar. The page must use only bundled assets and open instantly.

#### Behavior

- Seconds animate without layout shift.
- Number keys toggle matching visible to-dos when focus is not in an input.
- `E` edits commitments.
- Reduced-motion preference removes transitions but preserves state changes.

### 8.4 Distraction interceptor

When a top-level navigation matches a user-configured domain, Daymark displays a full-viewport overlay above the page.

#### Default sequence

1. Page begins loading.
2. Overlay appears immediately when the content script can run.
3. Copy shows the contextual cost: `2h 14m remain in your focus window.`
4. Prompt asks: `Still want to spend it here?`
5. Primary safe action is immediately available: `Go back`.
6. Continue action unlocks after five seconds: `Continue to YouTube`.

#### Rules

- Trigger only on top-level pages, never embedded players or iframes.
- Trigger once per configured cooldown, default 20 minutes per domain.
- Never trigger on browser internal pages, extension pages, local files, or allowlisted routes.
- Preserve the destination if the user continues.
- `Escape` selects `Go back`; the overlay never traps keyboard focus without an exit.
- Include `Pause interventions…` in a quiet overflow menu.
- Do not use shame, red danger styling, streak loss, or fake urgency.
- A user may configure “ask every visit,” a cooldown, or scheduled-only interception.

### 8.5 Daily commitments

- No fixed item limit; the list scrolls within its allocated region.
- The empty action reads `Add to-do`.
- Items are plain text, maximum 80 characters.
- Completion is reversible until the daily reset.
- At the configured day start, yesterday’s completion state resets.
- Optional setting carries unfinished text forward; default on.
- Completion produces one restrained check transition and no confetti.

### 8.6 Badge and notifications

#### Toolbar badge

- Shows rounded-down hours remaining in the active focus window: `5h`.
- Shows `<1h` in the final hour.
- Shows `—` outside a configured window.
- Updates at meaningful boundaries through scheduled alarms, not a continuously running process.
- Badge color uses neutral ink normally and amber only inside the final hour.

#### Notifications

- Off by default.
- Recommended presets: focus midpoint, two hours left, one hour left, focus end.
- Maximum four notifications per day by default.
- Notification copy is factual and includes the next commitment when available.
- No notification fires during quiet hours or after the day end.

## 9. Time model and edge cases

All timers derive from target timestamps, never from decrementing counters. Visible surfaces calculate `target - now` on render and on each tick.

### Definitions

- **Day window:** configured day start to configured day end. This is not astronomical daylight.
- **Focus window:** configured productive interval, usually within the day window.
- **Percent used:** elapsed time divided by total configured window duration, clamped to 0–100%.
- **Active phase:** focus window takes precedence; otherwise day window; otherwise day complete/upcoming.

### Required edge handling

- Windows may cross midnight.
- Daylight-saving changes use local wall-clock targets and recalculate after timezone changes.
- Sleep/wake or suspended browsers immediately reconcile against current time.
- Manual system-clock changes trigger recalculation.
- A missing or invalid schedule falls back to setup, never `NaN` or a negative timer.
- At zero, the timer changes state instead of counting upward or below zero.

## 10. Visual design specification

### Design concept: precision day clock

The product should feel like a beautifully made instrument: dense enough to be useful, quiet enough to scan instantly, and precise enough to trust. The UI is editorial and architectural, not card-based.

### Hierarchy

- One oversized countdown owns 55–65% of the visual attention.
- Secondary data sits on shared baselines and thin separators.
- Avoid cards within cards, dashboard grids, floating pills, and ornamental containers.
- Use whitespace to separate modes, not to make the interface sparse.
- Every visible label must explain a number, an action, or current state.

### Typography

- Use a bundled variable sans or the platform system font for interface text.
- Countdown uses tabular numerals and fixed-width digit slots.
- Primary countdown: 52–64 px popup; responsive 96–180 px new tab.
- Labels: 11–12 px, medium weight, modest tracking, uppercase only for short phase labels.
- Body/actions: 13–15 px.
- Minimum body size: 12 px. Compact instrument labels may use 9 px when short, high-contrast, and nonessential to operating the control.
- Never use multiple display typefaces or ultra-light numeral weights.

### Color

Base palette uses near-black graphite, warm off-white, cool gray, and one time-sensitive accent.

- Dark background: `#111210`.
- Dark foreground: `#F2F1EB`.
- Light background: `#F4F2EC`.
- Light foreground: `#181916`.
- Muted text must meet WCAG AA contrast.
- Progress accent transitions semantically: mineral blue early, muted amber late.
- Red is reserved for actual errors, never time passing.

Final implementation should convert the palette into perceptually consistent OKLCH tokens and verify contrast in both themes.

### Shape and surface

- Default radius: 8 px for controls, 12 px maximum for menus/dialogs.
- Main content uses flat surfaces and 1 px separators.
- Shadows only for transient layers such as menus and the interceptor.
- No gradients, glassmorphism, glowing rings, or decorative noise in MVP.
- The progress visualization should be a precise 2–4 px rail or a single thin ring, never a bulky gamified gauge.

### Spacing

- 4 px base unit.
- Popup outer inset: 20 px.
- Major section gap: 24–32 px.
- Control height: 36–40 px.
- Alignment must follow a small number of strong vertical axes.

### Iconography

- Use one professional outline icon family.
- Icons are 16 or 18 px, consistent stroke, and paired with labels when meaning is not universal.
- No emoji in the shipped interface.
- Extension icon should remain recognizable at 16 px: a simple interrupted circular day mark, tested on light and dark browser chrome.

### Motion

Motion is a first-class product system. It should make Daymark feel engineered, immediate, and alive without turning the countdown into a spectacle. Every animation must provide feedback, orientation, continuity, or rare delight. If it has no identifiable purpose, remove it.

#### Motion character

- Decisive start, soft landing, no bounce in routine UI.
- Continuity over replacement: shared elements move or change in place instead of disappearing and reappearing.
- Spatially correct origins: menus emerge from their trigger; panels enter from their attached edge; dialogs remain centered.
- Asymmetric timing: entrances may settle slowly; exits complete 20–30% faster.
- Frequent interactions feel nearly instant. Rare milestones may carry slightly more personality.
- Keyboard-initiated actions update instantly; no transition delays rapid keyboard use.

#### Motion tokens

| Token | Value | Use |
|---|---:|---|
| `motion-instant` | 0 ms | Keyboard actions, reduced motion, repeated tooltips |
| `motion-press` | 120 ms | Button/toggle press feedback |
| `motion-fast` | 150 ms | Digit, icon, label, and hover state changes |
| `motion-base` | 220 ms | Progress, menus, toasts, commitment completion |
| `motion-panel` | 280 ms | Drawers, settings panels, interceptor entry |
| `motion-rare` | 420 ms max | First setup completion or day-complete transition |
| `ease-enter` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entering and settling |
| `ease-move` | `cubic-bezier(0.25, 1, 0.5, 1)` | Moving across the screen |
| `ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Short exits only |

Routine interactions remain under 300 ms. Duration scales with distance; a 4 px icon movement must never take as long as a viewport-level panel.

#### Countdown choreography

- Only digits that change animate; stable digits, separators, and labels remain still.
- A changing digit uses a clipped vertical reel: outgoing glyph moves 6–8 px and fades while the incoming glyph enters from the opposite edge.
- Duration: 150 ms with `ease-enter`; fixed-width tabular slots prevent layout shift.
- Minute and hour boundaries may use a slightly stronger 10 px travel but must finish within 180 ms.
- When the target reaches zero, the final digit settles first, then the phase label and target copy crossfade 60 ms later. Total sequence stays under 360 ms.
- Background-tab or suspended ticks are never replayed. On return, jump directly to the correct time and animate only the next live tick.
- The timer does not animate on initial popup or new-tab mount; it is immediately readable.

#### Progress rail/ring

- Progress interpolates to its next truthful value over 220 ms with `ease-move`.
- The visualization never continuously loops or breathes.
- Final-hour accent changes through a 240 ms color transition without flashing.
- Phase changes animate rail position first, then supporting label 50–70 ms later; the primary time never waits for the sequence.
- A large correction after sleep, timezone change, or manual clock change crossfades to the new value instead of sweeping through stale time.

#### Daily commitments

- Press feedback scales the active control to `0.97` for 120 ms.
- Completion sequence: check draws/fades in, text opacity falls to 55%, and strike line reveals left-to-right. These begin within 40 ms of one another and finish within 220 ms.
- Undo reverses the same spatial sequence in 160 ms.
- Editing transitions between label and input through a 120 ms crossfade with at most 2 px movement.
- When all visible items are complete, the section receives one rare 320 ms settling moment: progress accent briefly brightens and returns. No confetti, particles, bounce, or sound.
- Toggling via a number key is instant because it is keyboard initiated.

#### Interceptor

- Overlay and foreground content animate as one paired system with identical duration and easing.
- Entry: overlay fades in while content translates 8 px upward and settles over 280 ms with `ease-enter`.
- The overlay is interactive from the first frame; animation never delays `Go back`.
- The five-second wait is communicated by a thin linear progress line and changing button label. Do not animate a large radial timer or pulse the whole screen.
- Continue unlocks through a 150 ms label/color transition. The button does not jump, resize, or change position.
- Exit completes in 160 ms. `Go back` exits opposite the entry direction; `Continue` gently recedes into the page, preserving the meaning of each choice.
- Repeated interception within the same browser session may shorten entry to 180 ms to reduce fatigue.

#### Menus, settings, and feedback

- Popup menus scale from `0.88` to `1` and fade from their trigger origin over 180 ms.
- Settings drawers slide from their attached edge over 280 ms with `ease-move`; content arrives with the panel rather than staggering afterward.
- Step-based onboarding moves left when advancing and right when returning, over 240 ms.
- Toasts translate 6 px and fade over 200 ms; rapid replacements retarget from their current state.
- Theme changes are instantaneous. Disable transitions during the token swap to prevent the entire interface from flashing through intermediate colors.
- Hover feedback is limited to 100–150 ms and only runs on fine-pointer devices. Focus and pressed states receive equivalent non-hover feedback.

#### Implementation rules

- Prefer interruptible CSS transitions, then Web Animations API when orchestration needs explicit cancel/reverse control.
- Use CSS keyframes only for finite, predetermined sequences that cannot be interrupted.
- Animate `transform` and `opacity`; color transitions are allowed for state feedback.
- Do not animate `width`, `height`, `top`, `left`, or other layout properties.
- Never use `transition: all`.
- Toggle `will-change` only while an animation runs and remove it on completion.
- A component owns its transform. Do not combine competing CSS and JavaScript transform systems on the same element.
- Rapidly toggled UI must retarget smoothly from its current visual state rather than restarting from frame zero.
- No element loops, pulses continuously, or consumes animation resources while hidden.

#### Reduced motion

- Honor `prefers-reduced-motion: reduce` across every surface without requiring a Daymark setting.
- Remove translation, scaling, reels, drawing effects, and sequenced delays.
- Preserve instant state changes and optional opacity fades no longer than 100 ms.
- The five-second interceptor delay remains a functional wait, but its progress line updates without motion.
- Reduced motion must never hide feedback, change meaning, or make an interaction slower.

### Copy voice

Use short, neutral, specific language.

Good:

- `2h 14m remain.`
- `Focus ends at 5:00 PM.`
- `Still want to spend it here?`
- `One commitment left.`

Avoid:

- `Stop wasting your life.`
- `You failed again.`
- `Crush your goals!`
- Generic inspirational quotes.

## 11. Key states

Every primary surface requires designed states for:

- first run;
- before day start;
- active focus window;
- active day outside focus;
- final hour;
- day complete;
- all commitments complete;
- empty commitments;
- paused interventions;
- permission denied;
- browser storage error;
- light theme, dark theme, high contrast, and reduced motion.

## 12. Accessibility

- Meet WCAG 2.2 AA for extension-owned surfaces.
- Full keyboard support, visible focus, logical tab order, and no keyboard traps.
- Screen-reader labels include both time value and target context.
- Announce major phase changes, not every second.
- Use semantic controls, lists, progress elements, and headings.
- Do not encode progress or urgency by color alone.
- Support 200% zoom in the popup without hiding actions; scrolling may activate at enlarged text sizes.
- Minimum pointer target: 36 × 36 px in the compact popup, 44 × 44 px elsewhere.

## 13. Privacy and permissions

### Data stored locally

- Day and focus schedules.
- Appearance and notification preferences.
- To-do strings and completion state.
- Intercepted domain rules, cooldowns, and pause state.
- Optional local aggregate counts needed for product reflection.

### Data explicitly not collected in MVP

- Full browsing history.
- Page content.
- Search queries.
- Keystrokes outside Daymark surfaces.
- Account identity.
- Analytics sent to a server.

### Permission policy

- Request the narrowest permissions possible.
- Ask for site access only when the user enables interception and only for chosen sites where browser support permits.
- Explain each permission before the native browser prompt.
- Product remains useful as a countdown if interception, notifications, or new tab are declined.
- Settings includes a plain-language `Data & permissions` section and `Delete all Daymark data` action.

## 14. Technical architecture

### Surfaces

- **Popup:** fast status and daily actions.
- **New-tab override:** optional high-impact awareness surface using a packaged local page.
- **Options/settings page:** onboarding, schedules, site rules, permissions, and accessibility.
- **Content script:** renders the interceptor only on user-selected destinations.
- **Background runtime:** schedules alarms, updates badge, handles notifications, reconciles daily state, and coordinates messages.

### Shared core

- TypeScript domain layer for schedule math, phases, percentages, and formatting.
- Shared state schema with explicit migrations.
- Shared design tokens and components across popup, new tab, options, and interceptor.
- Thin API adapter normalizing `browser.*` and `chrome.*` differences.
- Browser-specific manifest generation at build time.

Chrome-family Manifest V3 uses an extension service worker. Firefox packaging must account for its current background-runtime behavior rather than assuming the Chrome manifest is portable unchanged. Both Chrome and Firefox support a packaged new-tab override; browser-specific behavior and store review requirements must be checked during release preparation. [Chrome manifest reference](https://developer.chrome.com/docs/extensions/reference/manifest) · [MDN background reference](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background) · [MDN new-tab override reference](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/chrome_url_overrides)

### State model

```text
Settings
  schedule: dayStart, dayEnd, focusStart, focusEnd, weekdays
  surfaces: newTab, badge, notifications
  appearance: system | light | dark
  accessibility: reduceMotion override

DailyState
  localDateKey
  commitments[]: id, text, completed
  interventionPauseUntil

SiteRule
  id, hostname, enabled, scheduleMode, cooldownMinutes
  lastInterceptedAt
```

### Runtime constraints

- Do not rely on background globals surviving suspension.
- Persist durable state before acknowledging changes.
- Use scheduled alarms for badge and notification boundaries.
- Recompute current time state whenever a surface wakes.
- No remotely hosted executable code.
- New-tab and popup boot paths must not wait on network access.

## 15. Functional acceptance criteria

### Countdown

- Given a valid schedule, all surfaces show the same remaining time within one second.
- Timer remains correct after device sleep, browser suspension, timezone change, and midnight crossing.
- Progress never renders below 0% or above 100%.

### Interceptor

- Matches configured hostnames and documented subdomain behavior.
- Appears no more often than the configured cooldown.
- `Go back`, delayed continue, keyboard escape, pause, and allowlist actions work.
- Does not intercept embedded content, unsupported pages, or nonmatching domains.

### Daily commitments

- To-dos have no fixed count and the rendered list remains bounded.
- Edits and completion sync across open extension surfaces.
- Reset occurs once per local day window and survives browser restart.

### Badge and notifications

- Badge changes at hour/final-hour boundaries without requiring an open UI.
- Notifications honor opt-in, schedule, cap, and quiet hours.
- Disabled permissions degrade without repeated prompts or broken UI.

### Cross-browser

- Automated domain/time/state tests run against shared code.
- Built packages load without manifest errors in the current stable Chrome, Edge, Brave, and Firefox release lines.
- Popup, new tab, interceptor, badge, notifications, permissions, install/update, and storage migration receive real-browser smoke coverage.

## 16. Quality bar

The release is not complete at “functionally works.” It must satisfy:

- No visible placeholder copy, dead controls, or generic component-library defaults.
- No layout shift when digits change.
- Visible motion holds 60 fps under CPU-throttled interaction testing on the support baseline.
- Animation code contains no layout-property transitions or `transition: all`.
- Rapid toggle/reversal tests show transitions retarget without snapping or restarting.
- DevTools 10% playback review confirms correct transform origins, paired timing, and no one-frame flashes.
- Every animation is checked with emulated reduced motion; state and feedback remain complete.
- `will-change` exists only during active motion, with no permanent mass layer promotion.
- Pixel-level visual review at popup, laptop new-tab, and ultrawide new-tab sizes.
- Keyboard, screen-reader, contrast, zoom, reduced-motion, and high-contrast checks.
- Cold-load and repeat-load performance measurement.
- Unit tests for time math and state migrations.
- Integration tests for reset, pause, cooldown, and permission-denied flows.
- Manual unpacked-extension QA in each target browser.
- Store-ready packages whose archive contents and manifests are verified.

## 17. Metrics without surveillance

MVP success can be evaluated with optional, explicit, privacy-preserving telemetry later. Until then, a local-only diagnostics panel may show:

- days used;
- popup/new-tab encounters;
- intercepts shown;
- destinations abandoned vs. continued;
- commitments completed.

No URLs beyond configured hostname rules, page titles, content, or event timestamps leave the device. Any future analytics require a separate consent and privacy review.

## 18. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Interceptor becomes annoying | Opt-in domains, cooldowns, pause controls, immediate exit |
| New-tab override feels invasive | Separate opt-in, instant page, easy disable instruction |
| Countdown creates anxiety | Neutral language, no red urgency, configurable surfaces |
| Service worker suspension causes stale state | Timestamp-derived calculations and alarm-driven boundaries |
| Browser differences break parity | Shared core, generated manifests, per-browser smoke matrix |
| Broad permissions reduce trust | Feature-triggered requests and narrow optional host access |
| UI becomes a crowded dashboard | Fixed hierarchy and a bounded scrolling to-do region |

## 19. Release phases

### Phase 1 — Product shell

Schedule model, popup, new tab, commitments, storage, theme, and time-math tests.

### Phase 2 — Intervention system

Site rules, optional permissions, content overlay, cooldowns, pause behavior, badge, and notifications.

### Phase 3 — Polish and release

All states, accessibility, motion, performance, browser-specific manifests, manual browser QA, store assets, privacy copy, and signed packages.

## 20. Product decisions locked for MVP

- Working title: Daymark; final naming can change without changing scope.
- Day progress means the configured waking/day window, not sunrise-to-sunset daylight.
- Interception is a five-second choice point, not a hard block.
- New-tab replacement, site interception, and notifications are independently opt-in.
- To-dos have no fixed item limit.
- No account, backend, social layer, or AI.
- Local-first privacy is a product feature, not only an implementation detail.
- Visual direction is a dense, editorial precision instrument—not a card dashboard.
