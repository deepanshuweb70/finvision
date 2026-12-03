# WCAG 2.1 AA review record

Date: 2026-12-03  
Scope: FinVision web dashboard routes (Overview, Portfolio, Watchlist, Market news), theme variants, navigation, and position/watchlist dialogs.

## Recent accessibility improvements (2026-12-03)

- Added a visible-on-focus skip link to jump directly to the main content landmark.
- Added a stable `#main-content` target and made the main landmark programmatically focusable.
- Strengthened the global `:focus-visible` outline to 3px with offset.
- Added `prefers-reduced-motion: reduce` overrides for animation, transitions, and scrolling.
- Added forced-colors focus styling and minimum 24px coarse-pointer targets for common controls. These source changes are not a substitute for manual verification in target browsers.

## Evidence available

- Automated Playwright axe checks are part of GitHub Actions. CI run #19 passed all steps, including End-to-end and accessibility checks.
- Global visible focus styling is defined with `:focus-visible` in `src/styles/tokens.css`.
- Dialog uses `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, initial focus, Tab/Shift+Tab focus wrapping, Escape dismissal, and focus restoration.
- Lazy route fallback uses a status-announced skeleton; an app-level error boundary exposes an alert and reload action.
- Watchlist virtual rows are exposed as list/listitem semantics with a labelled scroll region.

## Manual test report

| Check | Result | Evidence / scope |
|---|---|---|
| Keyboard navigation | User-reported pass, limited scope | User confirmed keyboard interaction works for navigation, chart, and modal. Not a full route-by-route keyboard audit. |
| VoiceOver | User-reported pass, limited scope | User confirmed Mac VoiceOver works for navigation, chart, and modal. Browser/version and detailed announcement output were not recorded. |
| Other screen-reader routes and error states | Not verified | Portfolio form validation, news, watchlist actions, tables, and error announcements still need dedicated testing. |

Tester: Project owner (user-reported)  
Date: 2026-12-03  
Assistive technology: macOS VoiceOver (browser/version not recorded)

## Source-level checks

| Area | Source review | Notes |
|---|---|---|
| 1.1 Text alternatives | Partial | Icon-only controls have aria-labels in the reviewed shell/dialog code; verify all chart controls and decorative images manually. |
| 1.3 Structure and relationships | Partial | Main navigation, main content, headings, tables, and dialog labelling are present; verify heading order and table headers on every route. |
| 1.4 Contrast and resizing | Not fully verified | Themes define text/accent tokens and 320px minimum viewport. Run contrast measurement on every text/state combination and zoom to 200%/400%. |
| 2.1 Keyboard | Partial; user-reported pass for navigation, chart, and modal | Dialog traps focus and supports Escape; global focus-visible outline exists. Remaining routes and controls require full keyboard traversal. |
| 2.4 Navigation | Partial; user-reported pass for navigation | Named navigation and labelled controls exist. Verify full focus order, skip navigation, and focus visibility in deployed browser. |
| 3.3 Input assistance | Partial | Position form has labels, validation messages, and aria-describedby/aria-invalid. Test errors with keyboard and screen reader. |
| 4.1 Name, role, value | Partial; user-reported pass for chart and modal interaction | Dialog, status, alert, and list semantics are present. Verify accessible names for chart canvas/SVG and all icon buttons. |

## Remaining manual checks

- [ ] Keyboard-only pass on every control on Overview, Portfolio, Watchlist, News, theme switcher, and both dialogs.
- [ ] Complete VoiceOver + Safari pass for all routes, tables, form errors, watchlist actions, and dialogs; record browser and OS versions.
- [ ] Contrast ratios measured for normal text (4.5:1), large text (3:1), and non-text controls (3:1) across dark, light, and contrast themes.
- [ ] Browser zoom at 200% and 400%, plus reflow at 320 CSS px, with no loss of content or functionality.
- [ ] Reduced-motion preference checked for skeleton animation and other motion.
- [ ] Focus order, focus not obscured, target size, labels/instructions, and error identification verified.

**Conformance status: Not yet certified.** The project owner has reported successful keyboard/VoiceOver interaction for navigation, chart, and modal. Automated axe checks passed in CI. Remaining contrast, zoom/reflow, reduced-motion, and full route/assistive-technology checks are not evidenced yet; this record is not an independent WCAG conformance certification.
