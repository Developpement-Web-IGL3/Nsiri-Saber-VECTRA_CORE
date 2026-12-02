# VECTRA_CORE frontend audit

Date: 2026-12-02  
Branch: `feature/frontend-audit`  
Scope: Angular 22 standalone frontend, shell, all routes/pages, styling, forms, dashboard, loading/empty/error states, responsive behavior, and accessibility.

## Summary

**Audit Health Score: 11/20 — Acceptable; significant work is needed.**

| Dimension | Score | Finding |
|---|---:|---|
| Accessibility | 2/4 | Closed mobile navigation remains tabbable off-screen; many labels are under 13px; document language is English while UI is French. |
| Performance | 3/4 | Lazy routes; production initial bundle 379.51 kB raw (95.82 kB estimated transfer). No runtime performance profile taken. |
| Theming | 1/4 | Some tokens exist, but late global overrides and hard-coded colors remap Tailwind utility classes. |
| Responsive | 3/4 | Sampled 390px routes have no horizontal overflow; mobile keyboard navigation is broken and the tablet icon rail has no visible labels. |
| Implementation integrity | 2/4 | Real routes, services, and API contracts are retained, but styling is split between utilities, tokens, and global overrides. |

The application has a real Angular foundation and business modules. The login page has a recognizable composition and the shell exposes the main destinations. Operational pages lack a readable type scale and one predictable styling system. Preserve the VECTRA identity, routes, API contracts, and existing workflow labels.

## Findings

### P1 — Closed mobile navigation remains in the tab order

- **Location:** [app.html](../frontend/src/app/app.html#L39), [styles.css](../frontend/src/styles.css#L211)
- **Evidence:** at 390×844, the first Tab in the overview focused the off-screen sidebar wordmark at `x = -290px`. The menu button has no `aria-expanded` or `aria-controls`.
- **Impact:** keyboard users encounter invisible navigation before the visible page controls.
- **Fix:** remove the closed drawer from keyboard navigation, expose its state, and define coherent close and focus behavior.

### P1 — The declared document language is wrong

- **Location:** [index.html](../frontend/src/index.html#L2)
- **Evidence:** `lang="en"`; rendered pages and forms are in French.
- **Impact:** screen readers can pronounce the entire interface incorrectly (WCAG 3.1.1).
- **Fix:** declare French and verify related page metadata.

### P1 — Operational text is undersized

- **Location:** [styles.css](../frontend/src/styles.css#L81) and page styles for login, tables, messaging, and resources.
- **Evidence:** browser measurements on login: inputs 11px, tabs 10px, “Afficher” control 9px. Many page labels range from 7–12px. UI/UX guidance sets 13px as the smallest readable text and recommends 16px body text.
- **Impact:** reading and data entry become difficult, especially on mobile; the density relies too heavily on shrinking text.
- **Fix:** establish semantic type roles and recover density through layout and spacing.

### P2 — Styling layers compete with one another

- **Location:** [styles.css](../frontend/src/styles.css#L1), [late palette overrides](../frontend/src/styles.css#L285)
- **Evidence:** Tailwind 4 is imported, a small token set is declared, then broad `bg-*`, `text-*`, and `border-*` utility families are remapped by global selectors and `!important` rules.
- **Impact:** semantic states are hard to style predictably and local changes can be overridden by late global rules.
- **Fix:** consolidate color and surface tokens, then migrate screens to shared semantic classes without adding another component library.

### P2 — Some controls have incomplete keyboard semantics/focus

- **Location:** [login-page.ts](../frontend/src/app/pages/login-page.ts#L21), [styles.css](../frontend/src/styles.css#L39)
- **Evidence:** login mode buttons use `role="tab"` without tab/panel relationships or arrow-key behavior. The focus rule covers buttons, links, inputs, and selects, but not textareas used in forms.
- **Impact:** control state is inconsistently announced and keyboard focus can be hard to see in long text fields.
- **Fix:** use a button group or implement the full tabs pattern; cover every interactive field with a visible focus style.

### P2 — Tablet navigation hides its labels

- **Location:** [styles.css](../frontend/src/styles.css#L208)
- **Evidence:** at widths from 681px to 900px, nav link text becomes `font-size: 0`; Unicode glyphs remain without a visible tooltip or label.
- **Impact:** destinations are difficult to recognize for new users and users who do not distinguish the glyphs.
- **Fix:** keep an accessible name and show a label on hover/focus; inspect the tablet layout.

### P3 — Browser theme metadata still describes a dark page

- **Location:** [index.html](../frontend/src/index.html#L5)
- **Evidence:** `theme-color="#020617"` while the current UI uses light surfaces.
- **Impact:** browser chrome can clash with the page on mobile.
- **Fix:** align this value with the approved theme.

## Detector notes

`impeccable detect --json frontend/src` reported one side-accent border, six text/background combinations from the normalization selectors, and an advisory about the login grid background. The six combinations are static warnings and were not all confirmed as actual rendered pairs. The installed Impeccable binary has no `audit` subcommand, so this audit combines `detect`, source review, and browser inspection. Its URL detector failed because its Chromium connection closed; separate Playwright inspection succeeded.

## Prioritized implementation plan

1. **Design foundations:** define semantic colors, typography, spacing, radii, elevation, breakpoints, icon rules, and motion; preserve all existing business data and API-backed meaning.
2. **Application shell:** fix mobile/keyboard navigation and tablet labels; improve profile hierarchy without inventing notifications or unsupported features.
3. **Dashboard:** clarify KPIs, capacity, movements, alerts, and distributions using only `DashboardService` data.
4. **Operations:** harmonize lists, filters, tables, forms, and detail pages for countries, warehouses, and shipments while preserving routes and validation.
5. **Collaboration/admin:** apply shared patterns to team access, resources, messages, login/registration, and ADMIN console.
6. **States and finish:** verify loading, empty, error, success, validation, focus, keyboard, reduced motion, and mobile layouts; document reusable components.
7. **Per increment:** run lint, typecheck, tests, build, and browser checks at desktop/tablet/mobile sizes; repair the pre-existing test fixture failure before calling the suite green.

## Positive findings

- Angular 22 standalone, Router, lazy routes, guards, Signals, DI, Reactive Forms, and typed `HttpClient` services are in place.
- The 18 protected page routes were rendered with contract-shaped local API responses; each showed a heading and emitted no runtime errors. Login was inspected separately.
- Sampled routes at 390px had no horizontal overflow.
- Login and data pages already provide loading, empty, and/or error states.
- Current login screenshots: [desktop](frontend-audit/login-desktop.png), [mobile](frontend-audit/login-mobile.png).

## Verification and limits

| Check | Result |
|---|---|
| `npm.cmd run lint` | Passed |
| `npm.cmd run typecheck` | Passed |
| `npm.cmd run build` | Passed; initial bundle 379.51 kB raw, 95.82 kB estimated transfer |
| `npm.cmd test -- --watch=false` | 15/16 passed. Existing failure: `src/app/app.spec.ts` mocks `AuthService.session` but omits `user()`, which `app.html` calls. |
| Chromium login render | 1440×900 and 390×844; screenshots archived; no console/page errors. |
| Route inspection | 18 protected pages via in-memory session and mocked API; no runtime errors with contract-shaped fixtures. |
| Real API, backend permissions, screen reader, physical-device gestures | Not verified. Browser fixtures do not prove backend behavior. |

The full Impeccable critique remains pending: its Codex protocol requires two independent sub-agent assessments and explicit user authorization before they are started.
