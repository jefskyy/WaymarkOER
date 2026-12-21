# Project 1: Federated OER Referatory & Visual Mapper — AI Specification

> **Purpose of this document:** Complete architectural, UX, governance, and automation specification for **Project 1** (the central hub/visual mapper). Designed to be read by an AI coding assistant or human maintainer to build, extend, and audit the repository consistently.

---

## 1. Strategic Context (The 3-Project Ecosystem)

The overall initiative is split into three decoupled projects:
1. **Project 1 (This Repo — The Central Hub):** A static, metadata-driven visual referatory and index hosted on GitHub Pages. It does **not** host faculty classroom tools directly; it maps Learning Outcomes (LOs) across institutions, majors, and courses and links out to live resources.
2. **Project 2 (Founder's Classroom Tools):** Instructor-built interactive tools hosted separately (e.g., own GitHub Pages) that serve as the reference implementation plugged into Project 1.
3. **Project 3 (Onboarding Pathways):** Modular contribution workflows enabling new faculty and partner colleges to plug in—either via their own institutional hosting (Referatory/federated model) or lightweight starter templates.

---

## 2. Locked-In Architectural Decisions

| Area | Decision |
| :--- | :--- |
| **Hosting Model** | **Federated Referatory ("Hub & Spoke")** on **GitHub Pages** (static HTML/CSS/JS + JSON). No backend database, no Firebase. |
| **Repo Ownership** | Hosted on the founder's **personal GitHub account** to preserve leadership branding and impact attribution. One trusted colleague added as a **Collaborator** (`Settings → Collaborators`) as a backup maintainer. |
| **Visual Tech Stack** | **Plain HTML/CSS/JS + Cytoscape.js** (zero build step required). |
| **Metadata Standard** | **LRMI (Learning Resource Metadata Initiative) / Schema.org (`LearningResource`)** embedded via `<script type="application/ld+json">` inside contributor HTML pages. Supports both automated harvesting and public searchability for students. |
| **Submission Gating** | **100% Human-Gated.** Public users cannot edit live files or `sources.json`. Submissions enter via a structured GitHub Issue Form (`.github/ISSUE_TEMPLATE/submit-tool.yml`), with blank issues disabled via `config.yml`. Email notifications enabled via GitHub **Watch → Custom → Issues**. |
| **Analytics** | Cookie-free, privacy-friendly script (**Cloudflare Web Analytics** or **GoatCounter**) to track unique human visits and scope of reach without login walls or cookie banners. |
| **Empty LOs** | **Do not render empty/unfilled LOs** on the map. Only display LOs linked to active, approved tools to avoid visual clutter. |
| **Review Data Separation** | Store curator/AI-assigned badge tiers and rubric results in a separate **`data/reviews.json`** file rather than mixing them into `sources.json` or scraped LRMI metadata. |
| **Licensing Display** | Do **not** make licenses into map badges. Show license info (e.g., `Code: MIT | Content: CC BY-NC 4.0`) as plain text/subtle links inside the tool detail card. Recommended default for interactive HTML/JS tools: **MIT** for code + **CC BY 4.0** (or **CC BY-NC 4.0**) for educational content. |

---

## 3. Canonical Naming & Taxonomy

* **LO Code Format (Dash-Separated with Institution):** `[INST]-[DEPT]-[COURSE]-LO[N]`
  * *Examples:* `RIT-CIVE-210-LO3`, `OSU-BME-101-LO2`
  * Assigned/normalized by the human maintainer during Issue approval to prevent naming collisions across departments and colleges.
* **Media-Type Handling in Submission Form:** GitHub YAML Issue Forms are static (no dynamic conditional hiding). The form will include a **Media Type** dropdown (`HTML/JS`, `PDF`, `Google Doc`, `External App`, etc.) followed by a clearly labeled **Optional: Manual Metadata Override (Required only for PDFs / non-HTML resources)** section.

---

## 4. UI, Navigation & Accessibility Specifications

### Top-Level Site Navigation
1. **HOME (`index.html`)** — Interactive Cytoscape.js visual map + prominent link to the linear sitemap.
2. **ABOUT (`about.html`)** — Project vision, founder story/affiliation, backup maintainer note, and privacy-friendly analytics policy.
3. **CONTRIBUTE (`contribute.html`)** — How it works, direct link to the gated GitHub submission form, guidance on embedding LRMI (`schema.org`) metadata, licensing guidance (`MIT` vs. `CC BY 4.0` / `CC BY-NC 4.0`), and a copy-paste **AI prompt** so faculty can use an AI to generate their LRMI tag and self-check their tool before submitting.
4. *(Secondary Utility Views)* **Linear Sitemap (`sitemap.html`)** and **Graveyard (`graveyard.html`)**.

### Interactive Map Behavior (`js/map.js` + Cytoscape.js)
* **Obsidian-Style Auto-Spacing:** Force-directed layout so nodes naturally push apart as the repository scales.
* **Contextual Focus & Fade:** Selecting a major/pathway (e.g., `CIVE`) keeps its connected nodes/edges vibrant and dims unrelated majors (e.g., `BME`) to low opacity.
* **Subtle Breathing Effect:** Gentle, slow pulse/opacity modulation so pathways feel alive rather than static. **Must respect `prefers-reduced-motion: reduce`.**
* **Keyboard Navigation:**
  * `Arrow keys`: Cycle between connected nodes/pathways.
  * `Enter`: Drill into a major/topic pathway or open the selected tool card.
  * `Esc`: Back up one level / clear focus filter.
* **Guaranteed Accessibility Fallback (`sitemap.html`):** A purely linear HTML page organized as `Institution → Major → Course → Learning Outcome → Tool` for screen-reader users and quick `Ctrl+F` browsing.

---

## 5. Tiered Badge System & Visual Assets

All badge PNGs are exported at `2×` size (`64×64px` or `96×96px`, transparent background) and displayed at `28×28px`–`32×32px` pinned to the **top-right corner** of tool cards (`4px` gap if stacked). Every icon uses a distinct silhouette, high-contrast colors, and a crisp `1–2px` white outer border. Duplicate `alt` text into `title` (or hover tooltip) for sighted users.

* **Listed (Baseline Entry):** **No badge icon displayed on the map.** Present in JSON only (HTTPS, no forced login, clear learning objective).

| Badge Name | Category | Silhouette | Colorway | Icon Inside | Exact `alt` Text (Non-Tech Friendly) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Classroom Ready** | Quality Tier 1 (1 of 2) | Rounded square | Slate teal (`#1F6E6C`) | Bold white checkmark | `Classroom Ready badge: Ready to use in class today. Includes a clear learning objective, a reset button, and brief notes or guiding questions so another instructor can adopt it without guesswork.` |
| **Adoptable OER** | Quality Tier 2 (1 of 2) | Circular seal / 8-point rosette | Deep amber/gold (`#B4690E`) | Bold white 5-point star | `Adoptable OER badge: Our highest standard for open teaching tools. Meets all Classroom Ready standards, includes an open license for legal sharing, and provides editable source files so other faculty can adapt or customize it for their own courses.` |
| **Access Verified** | Independent Add-on | Flat-top, pointed-bottom shield | Deep royal blue (`#1D4ED8`) | Minimalist white accessibility figure | `Access Verified badge: Built for all learners. Checked for keyboard-only navigation, readable color contrast, and screen-reader labels—so students can use this tool with assistive technology and no login required.` |
| **Archived Link** *(Graveyard)* | Status Icon | Flat-bottom, rounded-top tombstone | Muted charcoal (`#4B5563`) | Bold light-gray `X` or crack line | `Archived link badge: This resource has been offline across multiple automated checks and has been moved to the Graveyard. Last known details and author contact information are preserved so you can reach out directly.` |

*Note: Future AI-assisted reviews will score tools against a rubric and propose updates to `data/reviews.json` for human approval.*

---

## 6. Link Health, Redirect Flagging & "Graveyard" Policy

1. **On Form Submission (`.github/workflows/check-submission.yml`):**
   * Triggers automatically when a new submission Issue is opened.
   * Runs `scripts/check_submission.py` on the submitted URL.
   * Checks HTTP status and specifically flags **`301`/`302` redirects**.
   * Posts a structured status comment directly onto the GitHub Issue for the maintainer to review before approving.
2. **Scheduled Maintenance (`.github/workflows/sync-referatory.yml`):**
   * Runs on a weekly/monthly cron schedule (plus manual `workflow_dispatch`).
   * Executes `scripts/update_map.py` across all URLs in `data/sources.json`:
     * Checks live status (`200 OK`) and **flags HTTP redirects** (`301`/`302`) in `STATUS.md` and via an automated Issue alert.
     * Scrapes `<script type="application/ld+json">` LRMI tags (falling back to manual overrides in `sources.json` for PDFs/non-HTML links).
     * Merges active metadata with `data/reviews.json` into `data/map-data.json`.
     * Updates failure counts in `data/link-history.json`.
3. **Graveyard Transition (`N` Consecutive Failures):**
   * When a URL fails **`N` consecutive checks** (recommended default: `3`), `update_map.py` removes it from `data/map-data.json`, appends its last known metadata + **author contact info** into `data/graveyard.json`, and opens a GitHub Issue tagged `dead-link` (triggering an email notification to the maintainer).

---

## 7. System Architecture Diagram (Mermaid)

```mermaid
flowchart TD
    %% External Actors & Contributors
    Fac[Faculty Contributors] -->|1. Submit Tool Form| IssueForm[.github/ISSUE_TEMPLATE/submit-tool.yml]
    You[You & Backup Collaborator] -->|2. Email Alert & Review| Issues[GitHub Issues Queue]
    IssueForm --> Issues

    %% Submission Verification Action
    IssueForm -.->|Triggers on Open| SubAction[.github/workflows/check-submission.yml]
    SubAction -->|Runs| SubScript[scripts/check_submission.py]
    SubScript -->|Posts Redirect / Status Comment| Issues

    %% Approval & Data Registry
    Issues -->|3. Human Approves & Edits| Sources[data/sources.json<br/>URLs + LO Codes + Manual Overrides]
    Issues -->|4. Assigns Badges| Reviews[data/reviews.json<br/>Quality Tiers + Access Verified]

    %% Automation Engine
    Cron([Weekly/Monthly Schedule<br/>or Manual Run]) --> Action[.github/workflows/sync-referatory.yml]
    Action -->|Executes| Script[scripts/update_map.py]
    Sources --> Script
    Reviews --> Script
    ExtSites((Instructor-Hosted Sites<br/>GitHub Pages / IRs)) <-->|HTTP/Redirect Check + Scrape LRMI| Script

    %% State & Generated Outputs
    Script <-->|Tracks Failure Counts| History[data/link-history.json]
    Script -->|Active Live Tools| MapData[data/map-data.json]
    Script -->|Failed N Checks| GraveData[data/graveyard.json]
    Script -->|Health & Redirect Dashboard| Status[STATUS.md]
    Script -->|Auto-Open Dead-Link / Redirect Alert| Issues

    %% Static Frontend (GitHub Pages)
    subgraph GHPages [GitHub Pages - Public Site]
        Index[index.html + js/map.js<br/>HOME: Cytoscape.js Map]
        About[about.html<br/>ABOUT: Vision & Affiliation]
        Contribute[contribute.html<br/>CONTRIBUTE: Guide, Licenses, AI Prompt]
        Sitemap[sitemap.html<br/>Linear Accessible Index]
        GravePage[graveyard.html<br/>Archived Tools + Contacts]
        Assets[assets/badges/*.png<br/>Quality, Access & Tombstone]
    end

    MapData --> Index
    MapData --> Sitemap
    GraveData --> GravePage
    Assets --> Index
    Assets --> GravePage

    %% End Users
    Users[Instructors & Students] -->|Browse / Arrow-Enter-Esc| Index
    Users -->|Screen Reader / Ctrl+F| Sitemap
    Users -->|Find Old Tools| GravePage
    Users -->|Outbound Click| ExtSites
    About -.->|Cookie-Free Script| Analytics((Cloudflare / GoatCounter))



















