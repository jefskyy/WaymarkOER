# Educational Tool Referatory — Design System & AI Implementation Guide

> **Instructions for AI Assistants:** Treat this document as the authoritative specification when generating HTML, CSS, templates, or components for this educational tool referatory. Pair it with the companion CSS variables and `.tool-card` styles. Do **not** alter the hex palette, swap the action label wording, introduce institutional logos, or revert to generic flat/black-shadow styling.

---

## 1. Branding & Governance Rules
* **Model:** Hybrid (Standalone/Lab Brand + Clear Institutional Attribution).
* **No Official Endorsement:** Do **not** use RIT logos, wordmarks, RIT Orange (`#F76902`), or black/orange institutional styling. The site must look polished and scholarly without implying official university IT vetting, security review, or endorsement.
* **Attribution & Disclaimer:** Credit the lab/institution in the subheader or footer (e.g., *"Curated by [Lab Name] at [Institution]"*) paired with a plain disclaimer: *"Listings are curated for research and educational reference and do not constitute official endorsement or IT vetting by [Institution]."*
* **Layout & Graph Boundary:** Grid layout and Cytoscape-style interactive graph instructions are already developed separately. Do **not** overwrite or redefine outer grid systems or Cytoscape styling.

---

## 2. Color Palette & Role Assignments

### Core Lab Palette
| Token | Hex | Role | Usage Rules |
| :--- | :--- | :--- | :--- |
| `--lab-green` | `#394C39` | **Primary Dark / Action** | Tool titles, primary buttons (`Navigate to tool`), header/footer anchors. |
| `--lab-blue` | `#386B66` | **Secondary Brand / Metadata** | Canonical LO codes, secondary links (`View Source / Remix`), footer links, primary button hover state. |
| `--lab-brown` | `#3F2F22` | **Primary Body Text** | Prose, card descriptions, outcome statements, shadow tint base (never use harsh pure `#000000`). |
| `--lab-orange` | `#CF6140` | **Accent / Focus** | Keyboard `:focus-visible` outlines, secondary link hover state, sparse UI accents. **Do not** use `#FFFFFF` text on small `#CF6140` buttons (borderline WCAG AA contrast at ~3.7:1). |
| `--lab-yellow` | `#E8BC65` | **Secondary Accent** | Sparse highlights only. Never use as text on light backgrounds. |
| `--lab-sage` | `#98A587` | **Structural Neutral** | Subtle borders, dividers, dashed Graveyard card outlines. Never use as body text. |
| `--lab-camo` | `#CFCAA2` | **Neutral Surface Wash** | Light tint behind Learning Outcome blocks (`rgba(207, 202, 162, 0.22)`). |
| `--lab-beige` | `#EAD4AF` | **Warm Label Surface** | Background for Media Type pills (paired with `--lab-brown` text). |

### Added Light Surfaces (Derived for Readability)
Pure Beige/Camo backgrounds make dense referatory UIs feel heavy. Always use these light neutral bases:
* `--surface-canvas`: `#F5F3EE` — Warm off-white page background behind cards so elevated white cards visibly float.
* `--surface-card`: `#FFFFFF` — Active tool card background.
* `--surface-graveyard`: `#F0EDE6` — Muted background for archived/inactive cards.
* `--text-muted`: `rgba(63, 47, 34, 0.72)` — Level/use tags, footer metadata, freshness stamps.
* `--border-subtle`: `rgba(152, 165, 135, 0.35)` — Crisp hairline borders on cards and footers.

### Color-Blind & Contrast Guardrails
* Separate `--lab-green` (`#394C39`) and `--lab-blue` (`#386B66`) with whitespace or neutral borders when they appear near each other (they share similar luminance).
* Always use `--lab-green` with `#FFFFFF` text (~9.5:1 contrast) for the primary button.

---

## 3. Typography & Hierarchy
Mirroring academic editorial pairing rules (clean neo-grotesque UI sans + readable body/hierarchy):
* **Primary UI / Headings Font:** `"Inter", "Helvetica Neue", Helvetica, Roboto, Arial, sans-serif`
* **Monospace (LO Codes):** `ui-monospace, SFMono-Regular, Menlo, monospace`
* **Sizing & Line Height:**
  * Card Title (`h3`): `1.2rem`, bold (`700`), `line-height: 1.25`
  * Description: `0.95rem`, `line-height: 1.55`
  * Learning Outcome block: `0.875rem`, `line-height: 1.45`
  * Canonical LO code: `0.8rem`, bold (`700`)
  * Media Type pill: `0.75rem`, semibold (`600`), `letter-spacing: 0.02em`
  * Footer & metadata: `0.8rem`, `line-height: 1.5`
  * Freshness stamps: `0.75rem`

---

## 4. Elevation, Radii & Spacing
* **Visual Style:** Modern, softly elevated cards with **warm brown-tinted shadows** (never cold black).
* **Border Radii:** `12px` card container (`--radius-card`), `8px` buttons (`--radius-btn`), `999px` pill labels, `0 6px 6px 0` Learning Outcome callout bar.
* **Shadows:**
  * Resting (`--shadow-rest`): `0 2px 6px rgba(63, 47, 34, 0.06), 0 8px 20px rgba(63, 47, 34, 0.05)`
  * Hover (`--shadow-hover`): `0 6px 14px rgba(63, 47, 34, 0.09), 0 14px 28px rgba(63, 47, 34, 0.08)` with `transform: translateY(-2px)`
  * Graveyard card: `box-shadow: none`, `border: 1px dashed var(--lab-sage)`
* **Spacing:**
  * Card padding: `24px`
  * Vertical gap between card sections: `16px`
  * Tight paired item gap (title + pill, badge group): `6px`
  * Action button/link gap: `14px`

---

## 5. Tool Card Anatomy & Data Mapping

Every card **must** follow this 4-section structure in order:

### 1. Card Header (At-a-Glance Identity)
* **Tool Title:** `name` (from LRMI or manual override).
* **Media Type Pill:** Short subtle label (e.g., `HTML/JS Simulation`, `PDF`, `Google Doc`, `External App`).
* **Badge Icons (Top-Right, `28×28px` to `32×32px` PNGs):**
  * **Quality Badge (0 or 1):** `classroom-ready.png` (Classroom Ready) or `adoptable-oer.png` (Adoptable OER). Leave blank if baseline Listed.
  * **Access Badge (Optional, independent):** `access-verified.png` (Access Verified).
  * **Archived Badge (Graveyard view only):** `archived-link.png` (Archived Link).
  * **Accessibility Rule:** Duplicate each badge's non-technical description into **both** the `alt` attribute (screen readers) and the `title` attribute (mouse hover tooltip).

### 2. Core Description & Learning Alignment
* **Short Description:** 1–3 plain-English sentences (`description`).
* **Canonical Learning Outcome Code(s):** Dash-separated code including institution (e.g., `RIT-CIVE-210-LO3`, `OSU-BME-101-LO2`).
* **Outcome Statement:** Human-readable text (`teaches` or `educationalAlignment.targetName`).
* **Level & Use Tags:** Compact plain text (e.g., `Undergraduate · Practice, Demonstration`), rendered only if provided in LRMI.

### 3. Primary Action Links
* **Primary Button — Exact Label: `"Navigate to tool"`**
  * Active cards: Outbound link to `live_url` with `target="_blank" rel="noopener noreferrer"`.
  * Graveyard cards: Replace/disable with `.btn-inactive` displaying `"Link Inactive — See Author Contact Below"`.
* **Secondary Link — `"View Source / Remix"` (Optional):** Render only when `source_url` exists (e.g., GitHub repo or editable document).

### 4. Attribution, Licensing & Metadata Footer (Plain Text)
* **Author & Institution:** `author.name`, `author.affiliation`.
* **Author Contact:** Required on Graveyard cards; optional on Active cards (email or institutional profile link).
* **License Line:** Plain text with subtle clickable links—**never badges** (e.g., `Code: MIT | Content: CC BY-NC 4.0`).
* **Freshness Stamp:** Two lightweight dates from automation/review files:
  * `Link last verified: YYYY-MM-DD` (from `update_map.py`)
  * `Badge reviewed: YYYY-MM-DD (Human / AI)` (from `reviews.json`)

---

## 6. Copy-Paste Starter Prompt for Your AI Builder
> "Build the tool card component and page template using the attached `STYLE_GUIDE.md` and CSS file. Strictly follow the 8-color lab palette plus light surfaces (`#F5F3EE`, `#FFFFFF`, `#F0EDE6`), warm brown-tinted shadows, and 4-section card anatomy. Label the primary outbound button exactly `Navigate to tool` (`target="_blank" rel="noopener noreferrer"`). Support both Active and Graveyard card states, omit blank optional badges/source links cleanly, and duplicate each PNG badge's plain-English description into both `alt` and `title`. Do not modify existing grid layouts or Cytoscape graph styling."


:root {
  /* Badge Tokens — Verified on #FFFFFF (Active) & #F0EDE6 (Graveyard) */
  --badge-classroom-ready: #1F6E6C;  /* Keep as-is — crisp slate teal */
  --badge-adoptable-oer:   #B4690E;  /* Lock in the darker amber (4.5:1+) */
  --badge-access-verified: #2B5B84;  /* Adjusted from #1D4ED8 to muted slate blue */
  --badge-archived:        #5C544B;  /* Adjusted from #4B5563 to warm charcoal */
}