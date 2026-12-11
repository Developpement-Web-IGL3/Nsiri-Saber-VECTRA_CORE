# VECTRA Core interface system

## Product and mode

VECTRA Core is a French-language, multi-company logistics operations workspace. Its core users monitor shipments and warehouse capacity, manage shared resources, communicate with colleagues, and govern tenant access. The interface is an **Operate** surface: legibility, status clarity, keyboard access, and repeat-use efficiency take priority over decorative novelty.

## Visual direction

Use the more vivid colors embedded in the VECTRA logos as the source of truth: navy `#072b55`, electric blue `#075fd5`, deep blue `#0649a5`, sky blue `#18a8ff`, and pale blue `#e7f1ff`. Use white data surfaces on the pale blue canvas. Blue identifies navigation, links, focus, selection, and primary actions. Green, amber, and red remain reserved for success, warning, and danger states. The map belongs on authentication; operational screens use real application data and quiet surfaces. Avoid gradients on operational panels, glass effects, ornamental charts, invented metrics, and new business modules.

## Color roles

| Role            | Token                            | Value                 | Use                                                |
| --------------- | -------------------------------- | --------------------- | -------------------------------------------------- |
| Main text       | `--ink`                          | `#142b49`             | Headings and primary content                       |
| Secondary text  | `--ink-soft`                     | `#334d6d`             | Supporting labels and values                       |
| Muted text      | `--muted`                        | `#607792`             | Secondary descriptions; preserve readable contrast |
| Subtle text     | `--muted-light`                  | `#91a4bb`             | Decorative metadata only                           |
| Page            | `--paper`                        | `#f3f8ff`             | Application background                             |
| Surface         | `--surface`                      | `#ffffff`             | Panels, tables, forms                              |
| Structure       | `--line` / `--line-strong`       | `#dce6f1` / `#c2d3e5` | Dividers, outlines, input borders                  |
| Brand           | `--primary` / `--primary-hover`  | `#075fd5` / `#0649a5` | Navigation, links, focus, selected states          |
| Brand highlight | `--brand-sky` / `--primary-pale` | `#18a8ff` / `#e7f1ff` | Decorative highlights and selected backgrounds     |
| Action          | `--accent` / `--accent-hover`    | `#075fd5` / `#0649a5` | Primary create, send, and submit actions           |
| Success         | `--success` / `--success-pale`   | `#15803d` / `#dcfce7` | Successful or healthy status with text/icon        |
| Warning         | `--warning` / `--warning-pale`   | `#a16207` / `#fef3c7` | Pending/capacity status with text/icon             |
| Danger          | `--danger` / `--danger-pale`     | `#b91c1c` / `#fee2e2` | Errors and suspension with text/icon               |

Do not use color alone to communicate status. Text contrast target is WCAG AA: 4.5:1 for normal text and 3:1 for large text and controls.

## Typography

Use Inter for interface text and headings, with system sans-serif fallbacks. Use tabular numerals for changing operational values. The type roles are:

| Role        | Token                     |                  Size |
| ----------- | ------------------------- | --------------------: |
| Micro       | `--font-size-micro`       | 12px; decorative only |
| Caption     | `--font-size-caption`     |                  13px |
| Body        | `--font-size-body`        |                  15px |
| Body large  | `--font-size-body-large`  |                  16px |
| Small title | `--font-size-title-small` |                  18px |
| Title       | `--font-size-title`       |                  24px |

Use at least 13px for readable labels and metadata, 15–16px for body copy and mobile controls. Keep heading tracking above `-0.04em`; allow French text to wrap rather than clipping it.

## Layout and spacing

Use the 4px spacing base and the named `--space-*` steps in `frontend/src/app/shared/styles.css`. Panels use 12px corners; smaller controls use 8px corners and larger distinct surfaces may use 16px. The desktop shell uses a fixed 252px sidebar and a fluid content area capped at 1360px. At tablet widths the sidebar becomes a labeled icon rail; hover and keyboard focus reveal its labels. At mobile widths the drawer is hidden from both sight and keyboard until opened, with a 44px trigger and a dismissible scrim.

## Elevation and components

Use flat white surfaces with one visible border; reserve a small shadow for popovers. Primary create/send/submit buttons are blue with white text, secondary buttons are white with a visible outline, and destructive actions use danger red. Tables must retain their data columns without squeezing text below readable sizes; use a labeled horizontal scroll region when needed.

## Motion and interaction

Use `--motion-fast` for hover/focus feedback, `--motion-standard` for state changes, and `--motion-drawer` for navigation. Transitions name the properties they change. Hover lift is limited to pointer devices. Reduced-motion preferences remove travel while retaining visible state changes. Every interactive control has hover, focus, active, disabled, and loading states as applicable.

## Accessibility and language

The product UI and document language are French (`fr`). Keep a visible focus ring, a logical keyboard sequence, current-route semantics, 44px touch targets for primary mobile controls, and a visible label for icon-only navigation at tablet widths. The mobile drawer exposes `aria-expanded`/`aria-controls`, closes on Escape and scrim activation, and returns focus to its trigger on dismissal. Empty, loading, success, and error messages describe the current state and an available next action.

## Data and behavior constraints

Use existing typed API services and route permissions. Do not invent shipment values, tenant names, currencies, bulk endpoints, notification behavior, or user-facing promises. When the current session contract omits a tenant's name, show a neutral workspace label until a supported name is available.
