# Project guide

## Confirmed decisions

These decisions supersede conflicting passages in the drafts below.

- Home opens directly on the Cytoscape map, with no separate landing illustration. Use the supplied cairn in the shared header. Until the network is available, Home previews the selected tool card.

- WaymarkOER hosts the index and review workflow. Projects 2 and 3 represent externally hosted tools. Faculty from every institution submit through the same GitHub form.
- Each tool has a permanent ID in the form `WM-000001`. See [the decision on tool identity](adr/0001-tool-identity.md).
- Record institution, course information when supplied, one primary learning outcome and applicable disciplines. The tool itself explains any secondary outcomes.
- Start with mechanical, civil, chemical, biomedical and combined electrical/computer engineering. Group aerospace and automotive under mechanical for now.
- Require free access, human proofreading and license verification. Noncommercial terms must cover content and code. Show each separately. See [license options](licensing.md).
- Humans approve badges and substantive changes. GitHub Actions checks links monthly without AI. The first confirmed failure moves a tool to the Graveyard.
- Tools may reside on institutional servers or other external hosts. GitHub hosts the submission process. Contribute has separate sections for new listings, updates and retirement. For changes, verify the request with the author using contact information already on record.
- Use one approved topic registry for both map views, search aliases and submission choices. Keep the active and Graveyard networks separate. See the [demonstration records](demo.md).
- Recommend CC BY-NC 4.0 for content and PolyForm Noncommercial 1.0.0 for code provisionally, pending legal review. These recommendations supersede MIT examples in the drafts.

See [architecture and search](architecture.md), [review rubric](rubric.md) and [ideas to revisit](ideas.md).

The [card example](card-example.md) illustrates the intended reading order.

## Drafts

- [Project specification](../Project_1_spec.md) covers the hub, faculty submissions, review and link checks.
- [Proposed directory tree](../Draft_directory.md) describes the intended files and their responsibilities. It is a plan for future work.
- [Style guide](../Styleguide.md) covers branding, accessibility and tool cards.

## Architecture review

The proposed flow starts with a faculty submission. A curator approves the tool and its learning outcomes. Maintenance scripts combine approved records, contributor metadata and reviews for the map and linear index.

| Open decision | Scenario to test |
| --- | --- |
| Discovery | A statics tool serves both mechanical and civil engineering. How should each path expose it? |
| Metadata authority | A contributor edits an outcome statement after approval. |
| Publication | A screen reader user follows the index with JavaScript disabled. |
| Recovery | An archived URL responds again but now serves different content. |

After agreement, turn each deliverable into a small ticket with an observable result and an acceptance check.
