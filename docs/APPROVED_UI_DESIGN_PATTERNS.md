# Approved UI Design Patterns

**Purpose:** Maintain a reusable, evidence-based reference for the visual and interaction patterns approved for Playoff Planner. Use this document when building new pages and during the later whole-site thematic review.

**Status:** Initial reference established. The Player Stat Corrections page is the first reference implementation, but its exact visual specifications still need to be inspected and documented from the current source code and rendered Testing experience. Do not treat unspecified details in this document as established design tokens.

## 1. Source of truth and approval rules

1. The existing **Matchup Planner Player Stat Corrections page** is the initial reference page because its styling and experience have been explicitly liked and approved.
2. Inspect the actual implementation and, where possible, the deployed Testing page. Do not infer exact styles from memory, mockups, or this document's headings.
3. Record concrete values and implementation references where they can be established: component names, CSS classes, design tokens, spacing, dimensions, colors, typography, breakpoints, and interaction behavior.
4. Distinguish:
   - **Approved:** explicitly reviewed and accepted.
   - **Observed:** currently present in the reference implementation but not yet explicitly approved as a reusable site-wide rule.
   - **Proposed:** suggested for review; not yet approved.
   - **Needs review:** unknown, inconsistent, or not yet inspected.
5. Do not silently turn an observed detail into a global requirement. Ask for review when a choice would materially affect the visual language.
6. Preserve established behavior and accessibility, including keyboard focus, touch targets, labels, and responsive behavior.
7. Keep this document concise enough to use, but specific enough to prevent each new page from inventing its own design.

## 2. First reference: Player Stat Corrections

**Reference:** Matchup Planner → Player Stat Corrections (the dedicated manual stat-correction editor page).

Claude: inspect this exact page before implementing the Individual Player Adjustments page. Populate the inventory below from the actual code and rendered experience. Include source file/component paths and relevant CSS/token references wherever possible.

### 2.1 Navigation and Back button — highest priority

The Back button is specifically important to preserve.

Document:
- Exact placement and alignment in the page header.
- Label, icon (if any), icon position, and spacing.
- Width, height, padding, border, radius, background, and typography.
- Hover, pressed, focus-visible, and disabled states.
- Navigation behavior, including unsaved-change handling.
- Responsive behavior at desktop, tablet, and narrow mobile widths.

**Requirement for new pages:** Reuse the same Back button component/pattern and behavior wherever appropriate. Do not substitute a generic browser-style back control or redesign it without explicit approval.

### 2.2 Page header and action row

Document:
- Header layout and alignment.
- Title size, weight, line-height, and spacing.
- Description/helper-text style and placement.
- Back / secondary action / primary Save button arrangement.
- Button hierarchy, dimensions, spacing, and responsive wrapping/stacking.
- Sticky or scrolling behavior, if any.

### 2.3 Typography and hierarchy

Document the actual styles used for:
- Page titles and section headings.
- Descriptions and helper text.
- Player names and team labels.
- Field labels, dropdown values, numeric values, and supporting metadata.
- Emphasis, muted text, and error/warning text.

Record font family, size, weight, line-height, and color from source where possible.

### 2.4 Layout and spacing

Document:
- Page/container maximum width and horizontal margins.
- Content padding and section spacing.
- Grid/column behavior.
- Player row height, internal alignment, and spacing.
- Control-to-label spacing.
- Divider and grouping conventions.
- Narrow-screen adaptations.

### 2.5 Controls and interaction patterns

Document the actual appearance and behavior of:
- Primary, secondary, outline, and destructive buttons.
- Dropdowns/select controls.
- Inputs and editable values.
- Confirmation dialogs and unsaved-change prompts.
- Save success, validation, and error states.
- Hover, pressed, selected, focus-visible, and disabled states.

### 2.6 Surfaces and visual treatments

Document:
- Page and panel backgrounds.
- Borders, separators, and corner radii.
- Selected/active treatments.
- Muted and emphasized colors.
- Error, warning, and destructive-action treatments.
- Shadows or elevation, if present.

Use existing project tokens or variables rather than introducing new colors or arbitrary values.

### 2.7 Responsive behavior

Inspect and document the reference page at representative desktop, tablet, and mobile widths. Record:
- Breakpoints and the source of those breakpoints.
- Header/action-row changes.
- Control sizing and wrapping.
- Player-row layout changes.
- Touch-target dimensions where measurable.
- Any horizontal scrolling and how it is handled.

Do not claim physical-device verification if only browser emulation was used. Clearly distinguish automated/emulated checks from actual device review.

## 3. Reuse rules for new pages

When implementing a new dedicated page:
1. Reuse the reference page's established components and patterns wherever the interaction is equivalent.
2. Keep navigation, especially Back, consistent.
3. Reuse typography, spacing, control styling, borders, surfaces, and responsive conventions.
4. Adapt only what the new page's content or interaction genuinely requires.
5. Do not copy unrelated page-specific structures merely for visual similarity.
6. Do not create new design tokens or one-off styling when an approved pattern already exists.
7. If a required pattern is missing or the reference has conflicting implementations, stop and report the choice rather than guessing.

## 4. Current application: Individual Player Adjustments

The Individual Player Adjustments experience is a **new, dedicated page**, not a section embedded in the existing Matchup Planner page. It should follow the Player Stat Corrections page's approved visual and interaction patterns.

Before implementation:
- Complete the reference-page inspection in Section 2.
- Reuse the actual Back button pattern, page header, action row, typography, spacing, controls, and responsive conventions.
- Record any necessary adaptation and explain why it is needed.
- Do not use this design-reference task as permission to redesign the Player Stat Corrections page.

After implementation, record any new patterns that have been explicitly reviewed and approved. Do not mark them approved merely because they were implemented.

## 5. Whole-site thematic review

Use this document as the shared reference during the planned page-by-page thematic review.

For each page:
1. Inspect desktop, tablet, and mobile layouts.
2. Compare equivalent elements against the approved reference patterns.
3. Identify inconsistencies and distinguish defects from intentional page-specific differences.
4. Recommend focused changes; do not automatically homogenize different workflows.
5. Present material design choices for review before implementation.
6. Implement approved changes in small, isolated batches.
7. Verify the actual Testing deployment and responsive behavior.
8. Update this document only when a pattern is explicitly approved or when a verified implementation detail needs to be recorded.

### Page review record template

For each reviewed page, record:
- **Page / workflow:**
- **Review status:** Not reviewed / In review / Approved / Changes required
- **Reference patterns reused:**
- **Intentional differences and reasons:**
- **Inconsistencies identified:**
- **Approved changes:**
- **Desktop verification:**
- **Tablet verification:**
- **Mobile verification:**
- **Testing deployment evidence:**
- **Open questions:**

## 6. Change log

| Date | Change | Status |
|---|---|---|
| 2026-12-24 | Established this reference document. Player Stat Corrections designated as the first source page; detailed inspection and specification capture pending. | Initial baseline |

---

**Important:** This document is a living design reference, not a blanket instruction to make every page identical. Consistency should make Playoff Planner feel coherent and intuitive while preserving the distinct needs of each workflow. User approval determines which observed or proposed patterns become shared standards.
