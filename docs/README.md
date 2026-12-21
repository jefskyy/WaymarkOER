# Project guide

## Drafts

- [Project specification](../Project_1_spec.md) covers the hub, faculty submissions, review and link checks.
- [Proposed directory tree](../Draft_directory.md) describes the intended files and their responsibilities. It is a plan for future work.
- [Style guide](../Styleguide.md) covers branding, accessibility and tool cards.

## Architecture review

The proposed flow starts with a faculty submission. A curator approves the tool and its learning outcomes. Maintenance scripts combine approved records, contributor metadata and reviews for the map and linear index.

| Open decision | Scenario to test |
| --- | --- |
| Tool identity | A simulation moves to a new URL while two courses still use it. |
| Curriculum structure | One course appears in two majors, and its outcomes change next year. |
| Metadata authority | A contributor edits an outcome statement after approval. |
| Publication | A screen reader user follows the index with JavaScript disabled. |
| Archiving | A tool comes back online after repeated failures. Its author has supplied no public contact. |
| Presentation | The style guide revises the Access Verified and Archived Link colors in the specification. |

After agreement, turn each deliverable into a small ticket with an observable result and an acceptance check.
