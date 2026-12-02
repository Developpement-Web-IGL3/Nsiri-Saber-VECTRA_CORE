# VECTRA_CORE frontend critique

Method: dual-agent (A: `/root/critique_a` · B: `/root/critique_b`)
Target: `frontend/src/app/app.ts` (product-wide frontend review)
Date: 2026-12-02

## Design specificity verdict

The product has recognizable logistics character in its domain-grouped navigation, operational dashboard, and network-map login visual. The dashboard is grounded in VECTRA's workflows rather than a generic admin template. Product language and several interaction patterns are less cohesive: English system labels interrupt a French interface, the breadcrumb is generic, and tenant identity falls back to an ID and a single-letter avatar. Overall: specific in its information architecture and visual anchor, uneven in product language and details.

### Detector and visual evidence

The source scan covered 51 files. It reported seven primary warnings and one advisory: a side-accent border at `frontend/src/styles.css:191`; three grouped gray-on-color warnings at line 334; three more at line 335; and the login grid background advisory at line 188. The contrast matches appear to be false positives from grouped utility selectors whose adjacent overrides change the rendered backgrounds and foregrounds. The side border is a non-actionable toast accent. The grid is a deliberate login backdrop that supports the product's network-map visual.

In a fresh browser context, the detector overlay injected successfully and reported 19 anti-patterns, including low contrast, undersized text, `hero-eyebrow-chip`, `kicker-above-heading`, and `codex-grid-background`. The broad detector output needs review against rendered states; the grouped selector warnings above were not confirmed as rendered contrast defects. The overlay screenshot was captured at `%TEMP%\assessment-b-overlay.png`; no repository file was changed for the overlay.

### Overall impression

The app feels operational and logistics-specific, and the login and dashboard have a coherent visual base. The largest opportunity is to make the experience reliable and readable for keyboard users, then bring system language, hierarchy, and feedback into one consistent product voice.

### What's working

- Domain-grouped navigation makes the breadth of logistics workflows understandable; governance navigation is appropriately role-specific.
- The dashboard includes loading, error, and empty states, and its operational data is tied to the dashboard service.
- Login has clear labels, autocomplete support, password reveal, validation, and submission feedback; it remained legible at the tested desktop and mobile sizes.

### Nielsen heuristic scores

| Heuristic | Score / 4 | Finding(s) that earn the next point |
|---|---:|---|
| 1. Visibility of system status | 3 | F1 → 4 |
| 2. Match between system and real world | 3 | F2 → 4 |
| 3. User control and freedom | 3 | F3, F10 → 4 |
| 4. Consistency and standards | 2 | F2, F4 → 3 |
| 5. Error prevention | 3 | F3 → 4 |
| 6. Recognition rather than recall | 3 | F5, F10 → 4 |
| 7. Flexibility and efficiency | 1 | F6 → 2 |
| 8. Aesthetic and minimalist design | 3 | F2 → 4 |
| 9. Help users recognize, diagnose, and recover from errors | 3 | F1 → 4 |
| 10. Help and documentation | 0 | F7 → 1 |

Total: 24/40 — Acceptable. Scores reflect the reviewed product and visual states; F10 adds a confirmed mobile keyboard issue to the source and browser evidence, without changing Assessment A's scores.

### Cognitive load

Moderate load: 3 checklist failures. The dashboard places several KPIs and operational panels in one view, filters/actions compete with the primary scan task, and multiple concerns are presented at once rather than progressively. Chunking, grouping, and the broad visual hierarchy pass structurally; working-memory demand is manageable in the registration choice set. Mobile overview showed no horizontal overflow at 390×844, though the closed drawer remains a keyboard concern (F10).

### Emotional journey

The network-map login gives the product a relevant point of entry, but English system copy interrupts the French UI. The dashboard's breadth can make urgent work compete for attention. Access approvals and suspension, shipment changes, and cost-related actions need clear consequence and reassurance. Loading/error/empty states help users recover, but the app does not provide contextual help for unfamiliar concepts.

### Priority issues

#### F10 · P1 — The closed mobile navigation remains keyboard reachable

**Heuristics:** 3, 4, 6. **Location:** `frontend/src/app/app.html`, `frontend/src/styles.css`.

At 390×844, the first Tab in `/overview` focused the off-screen sidebar wordmark at x = −290px. The menu button does not expose `aria-expanded` or `aria-controls`, and its accessible name stays “Ouvrir le menu” when open. Keyboard users encounter invisible controls and cannot reliably discover the drawer state. Remove closed-drawer descendants from the tab order, expose drawer state and relationship, and define close/focus-return behavior.

#### F1 · P2 — Dashboard freshness can claim “now” without a successful refresh

**Heuristics:** 1, 9. **Location:** dashboard freshness label and error state.

The static “Actualisé à l’instant” label can outlive a refresh, and an error may leave stale data visible without identifying it as stale. Bind the label to the successful request timestamp and distinguish updating, last successful update, and refresh failure.

#### F2 · P2 — French product language is mixed with English system labels

**Heuristics:** 2, 4, 8. **Location:** shell and dashboard labels.

“LOGISTICS OS,” “GLOBAL OPERATIONS INTELLIGENCE,” “SYSTEM ADMIN,” and “ADMIN CONSOLE” interrupt French workflow language; the “Opérations” breadcrumb is static rather than route-derived. Localize functional labels and derive the breadcrumb from the active route.

#### F3 · P2 — High-impact team access actions lack visible consequence and recovery

**Heuristics:** 3, 5. **Location:** team access approval and suspension controls.

Approval and suspension actions do not visibly confirm which member is affected or explain the consequence; the recovery path is unclear. Confirm the member and effect before applying the action, provide reversible reactivation where supported, and confirm the saved status.

#### F4 · P2 — Admin and tenant shells use inconsistent conventions

**Heuristic:** 4. **Location:** admin and tenant application shells.

Separate admin context is appropriate, but language, interaction, status styling, and navigation cues vary between shells. Align shared shell conventions while keeping the admin context visibly distinct.

#### F5 · P2 — Tenant identity is shown as an opaque ID

**Heuristic:** 6. **Location:** application shell identity label/avatar.

“Entreprise {companyId}” and a fixed “E” avatar make it harder to confirm which tenant is active. Show the tenant's actual name and derived initials; add a switcher only if switching is supported.

#### F6 · P2 — Repeated management work has limited efficiency support

**Heuristic:** 7. **Location:** shipment and user management tables.

Common work is largely performed one row at a time. Add bulk actions only where the API supports them; otherwise improve keyboard-friendly filtering and row-level action access.

#### F7 · P2 — Users cannot find contextual help

**Heuristic:** 10. **Location:** app-wide.

There is no searchable or contextual help entry for unfamiliar terms and high-impact actions. Add concise explanations near those decisions and provide a stable help entry point.

#### F8 · P2 — Empty inbox shows a prompt to select a message

**Heuristic:** 1. **Location:** inbox main pane empty state.

When no message exists, the main pane still says “Choisissez un message / Sélectionnez un message.” Show a neutral empty state until a message is available, then show the selection prompt.

#### F9 · P2 — Team suspension note is detached from the member row

**Heuristic:** 8. **Location:** team access member list.

The suspension note appears below and detached from its member row, weakening the relationship between explanation and status. Place it beside the relevant status/actions or in a clearly labeled panel footer.

### Persona red flags

- **Jordan, first-time administrator:** role/company choices at registration and a broad dashboard do not make the first recommended task obvious. The app needs a clear starting point and contextual explanations.
- **Casey, mobile operator:** login remained usable and overview had no horizontal overflow at 390×844, but keyboard focus can enter the off-screen navigation drawer before visible controls. One-handed interaction was not fully tested.
- **Sam, assistive-technology user:** the document declares `lang="en"` while the interface is French (`frontend/src/index.html:2`), and the mobile drawer does not announce expanded state. This risks incorrect pronunciation and hidden navigation state.

### Minor observations

- The login composition and dashboard are polished at 1440×900 and 390×844; sampled mobile overview stacks without horizontal overflow.
- The login grid background is intentional for the network-map motif; the detector advisory is not by itself a defect.
- A root source audit found late global Tailwind utility remapping in `frontend/src/styles.css` that competes with the declared tokens. Consolidate these rules as part of the design-system work rather than layering additional overrides.
- `frontend/src/index.html` declares English for a French product; correct it alongside language cleanup.
- Login mode buttons use `role="tab"` without tab/panel relationships or arrow-key behavior, and textareas lack the same explicit focus treatment as other inputs.
- At tablet widths, navigation labels become visually hidden while glyphs remain. Preserve visible labels or provide clear hover/focus names.
- Text sizes as small as 9–12px appear in functional controls and labels. Raise the minimum readable type size and recover density through layout.

### Questions to consider

- Which should lead the first improvement pass: mobile keyboard access, dashboard freshness, or French language and navigation consistency?
- Should the existing light-lavender palette and dark login visual remain the product direction while the type scale and shell are refined?
- For bulk efficiency, should the first pass stay with filtering and row-level keyboard access until backend-supported bulk operations are confirmed?

### All findings

| ID | P | H | Where | What | Fix |
|---|---|---|---|---|---|
| F1 | P2 | 1, 9 | Dashboard freshness/error state | Static “updated now” can be inaccurate; stale data is not marked after error | Bind to successful timestamp; show updating, last success, and error states |
| F2 | P2 | 2, 4, 8 | Shell/dashboard copy | Mixed French/English and static breadcrumb | Localize labels; derive breadcrumb from route |
| F3 | P2 | 3, 5 | Team access actions | Approval/suspension consequences and recovery are unclear | Confirm member/effect; allow supported reversal; confirm result |
| F4 | P2 | 4 | Admin and tenant shells | Shared conventions vary | Align language, interaction, status, and navigation cues |
| F5 | P2 | 6 | Shell tenant identity | Opaque company ID and fixed avatar | Display tenant name and derived initials |
| F6 | P2 | 7 | Shipment/user tables | Repeated work is mostly one-at-a-time | Add supported bulk actions or improve filtering/keyboard row actions |
| F7 | P2 | 10 | App-wide | No contextual/searchable help | Add inline explanations and stable help entry |
| F8 | P2 | 1 | Inbox empty state | Empty pane asks user to select a nonexistent message | Show neutral empty state until messages exist |
| F9 | P2 | 8 | Team access member list | Suspension note is detached from its row | Attach note to status/actions or labeled footer |
| F10 | P1 | 3, 4, 6 | Mobile drawer | Closed drawer wordmark is first keyboard focus at x=−290px; state not announced | Remove closed drawer from tab order and expose state, controls, and focus behavior |

