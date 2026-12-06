# VECTRA Core interface system

## Product and mode

VECTRA Core is a French-default, bilingual French/English multi-company logistics operations workspace. Users can switch the full application language; the selection persists in the browser, and dates and numbers follow the active locale. Its core users monitor shipments and warehouse capacity, manage shared resources, communicate with colleagues, and govern tenant access. The interface is an **Operate** surface: legibility, status clarity, keyboard access, and repeat-use efficiency take priority over decorative novelty.

## Visual direction

Retain the existing white and pale-lavender workspace, restrained indigo accents, and deep-navy login map. The design should feel like a calm operations room: clear, measured, and specific to logistics. The map belongs on authentication; operational screens should use real application data and quiet surfaces. Do not add gradients, glass effects, ornamental charts, invented metrics, or new business modules.

## Color roles

| Role           | Token                          | Value                 | Use                                                |
| -------------- | ------------------------------ | --------------------- | -------------------------------------------------- |
| Main text      | `--ink`                        | `#202842`             | Headings and primary content                       |
| Secondary text | `--ink-soft`                   | `#3d4965`             | Supporting labels and values                       |
| Muted text     | `--muted`                      | `#6f7b95`             | Secondary descriptions; preserve readable contrast |
| Subtle text    | `--muted-light`                | `#98a2b8`             | Decorative metadata only                           |
| Page           | `--paper`                      | `#f8f9ff`             | Application background                             |
| Surface        | `--surface`                    | `#ffffff`             | Panels, tables, forms                              |
| Structure      | `--line` / `--line-strong`     | `#e8eafa` / `#d8def2` | Dividers, outlines, input borders                  |
| Brand          | `--indigo` / `--indigo-deep`   | `#6268b8` / `#5057a3` | Primary actions, links, selected states            |
| Success        | `--emerald` / `--emerald-pale` | `#13836d` / `#e6f5f0` | Successful or healthy status with text/icon        |
| Warning        | `--amber` / `--amber-pale`     | `#a8630a` / `#fff3dd` | Pending/capacity warnings with text                |
| Danger         | `--red` / `--red-pale`         | `#bd4e48` / `#fff0ed` | Errors and suspension with text                    |

Do not use color alone to communicate status. Text contrast target is WCAG AA: 4.5:1 for normal text and 3:1 for large text and controls.

## Typography

Use DM Sans for interface text and Plus Jakarta Sans for display headings. Use tabular numerals for changing operational values. The type roles are:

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

Use one surface border for structure and a soft offset shadow for panel elevation. Avoid border-plus-shadow duplication. Primary buttons are indigo, secondary buttons are white with a visible outline, and destructive actions remain visually distinct. Tables must retain their data columns without squeezing text below readable sizes; use a labeled horizontal scroll region when needed.

## Motion and interaction

Use `--motion-fast` for hover/focus feedback, `--motion-standard` for state changes, and `--motion-drawer` for navigation. Transitions name the properties they change. Hover lift is limited to pointer devices. Reduced-motion preferences remove travel while retaining visible state changes. Every interactive control has hover, focus, active, disabled, and loading states as applicable.

## Accessibility and language

French (`fr`) is the default document language. The persistent French/English switch updates the document language and locale-aware dates/numbers. Keep a visible focus ring, a logical keyboard sequence, current-route semantics, 44px touch targets for primary mobile controls, and a visible label for icon-only navigation at tablet widths. The mobile drawer exposes `aria-expanded`/`aria-controls`, closes on Escape and scrim activation, and returns focus to its trigger on dismissal. Empty, loading, success, and error messages describe the current state and an available next action.

## Data and behavior constraints

Use existing typed API services and route permissions. Do not invent shipment values, tenant names, currencies, bulk endpoints, notification behavior, or user-facing promises. When the current session contract omits a tenant's name, show a neutral workspace label until a supported name is available.
