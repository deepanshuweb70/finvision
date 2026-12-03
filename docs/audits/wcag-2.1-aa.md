# WCAG 2.1 AA review record

Date: 2026-12-03  
Scope: FinVision web dashboard routes (Overview, Portfolio, Watchlist, Market news), theme variants, navigation, and position/watchlist dialogs.

## Evidence available

- Automated Playwright axe checks are part of GitHub Actions. The prior CI run passed; run #16 is validating the latest feature changes.
- Global visible focus styling is defined with `:focus-visible` in `src/styles/tokens.css`.
- Dialog uses `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, initial focus, Tab/Shift+Tab focus wrapping, Escape dismissal, and focus restoration.
- Lazy route fallback uses a status-announced skeleton; an app-level error boundary exposes an alert and reload action.
- Watchlist virtual rows are exposed as list/listitem semantics with a labelled scroll region.

## Source-level checks

| Area | Source review | Notes |
|---|---|---|
| 1.1 Text alternatives | Partial | Icon-only controls have aria-labels in the reviewed shell/dialog code; verify all chart controls and decorative images manually. |
| 1.3 Structure and relationships | Partial | Main navigation, main content, headings, tables, and dialog labelling are present; verify heading order and table headers on every route. |
| 1.4 Contrast and resizing | Not fully verified | Themes define text/accent tokens and 320px minimum viewport. Run contrast measurement on every text/state combination and zoom to 200%/400%. |
| 2.1 Keyboard | Partial | Dialog traps focus and supports Escape; global focus-visible outline exists. Keyboard traverse every route, chart control, menu, and watchlist action. |
| 2.4 Navigation | Partial | Named navigation and labelled controls exist. Verify focus order, skip navigation, and focus visibility in the deployed browser. |
| 3.3 Input assistance | Partial | Position form has labels, validation messages, and aria-describedby/aria-invalid. Test errors with keyboard and screen reader. |
| 4.1 Name, role, value | Partial | Dialog, status, alert, and list semantics are present. Verify accessible names for chart canvas/SVG and all icon buttons. |

## Required manual sign-off before claiming WCAG 2.1 AA conformance

- [ ] Keyboard-only pass on Overview, Portfolio, Watchlist, News, theme switcher, and both dialogs.
- [ ] NVDA + Firefox or VoiceOver + Safari pass for navigation, chart, tables, errors, and dialogs.
- [ ] Contrast ratios measured for normal text (4.5:1), large text (3:1), and non-text controls (3:1) across dark, light, and contrast themes.
- [ ] Browser zoom at 200% and 400%, plus reflow at 320 CSS px, with no loss of content or functionality.
- [ ] Reduced-motion preference checked for skeleton animation and other motion.
- [ ] Focus order, focus not obscured, target size, labels/instructions, and error identification verified.
- [ ] Record tester, browser/assistive technology versions, date, route coverage, issues, and retest outcomes.

**Conformance status: Not yet certified.** This file records source-level observations and the remaining manual test plan; it is not a completed independent WCAG audit.
