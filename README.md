# WaymarkOER

WaymarkOER helps instructors and students find teaching resources by learning outcome. Faculty host their own materials. Curators review submissions and connect approved tools to courses across institutions.

The planned GitHub Pages site will offer an interactive map and a searchable linear HTML index. Both should lead to the same resources.

## Getting started

To resume work in a new project chat, ask “Pick up ticket N using AGENTS.md” or “Resume the next unblocked ticket.” See the [ticket index and handoff checklist](docs/roadmap.md) and [live GitHub backlog](https://github.com/jefskyy/WaymarkOER/issues). The planned endpoint is a local v0.6.0 preview.

Open [index.html](index.html) locally in a modern browser. The static preview needs no installation, server or build. Use Tab and Enter to visit all five views. Search runs locally. Submissions remain closed. See [the curator workflow](docs/curation.md) for local verification. See [the project guide](docs/README.md) for upcoming features.

See the [glossary](GLOSSARY.md) for project terminology and [AGENTS.md](AGENTS.md) for working conventions.

## Permanent tool pages

Open [Teapot Truss](wm-900001/index.html) directly, even with scripting disabled. The lowercased Waymark ID determines the directory. Keep that ID when updating the external link.

Edit the example records in `data/demo.json`. Run `node scripts/pages.js` to refresh the marked card region in the homepage and regenerate the standalone pages using the shared header and footer. Run `node --test tests/pages.test.js` to check the generated files. Node is only needed for maintenance.

## Topics and disciplines

Curators maintain [the topic registry](data/topics.json). Keep the keys stable when renaming a topic or discipline. Each topic lists the disciplines approved for that topic in the preview. The starting pairs follow [the demonstration records](docs/demo.md).

In each tool’s `subjects` array, list one pair per intended use. For example, `{"discipline": "civil", "topic": "statics"}` covers Civil Engineering alone. Add a second pair for Mechanical Engineering when the tool supports both. The generator checks every pair before writing any pages.

## Fictional preview

[Active tools](sitemap.html) and [archived tools](graveyard.html) use synthetic records from data/demo.json. Run `node scripts/pages.js` and `node --test` to regenerate and verify the preview. Archived contact details are inert examples.

Future production exports, link checks and email jobs should use the corresponding lists from `productionInputs` in scripts/collections.js. Only explicitly non-demo records outside the demo ID list qualify. The preview never runs those jobs.

## Search

Open [Search](index.html#search) to find active and archived tools. Submit an exact ID such as WM-900003 to open its permanent page. Try CIV 201 or Kettle Truss to find Teapot Truss. Each result also links to the first applicable discipline and topic on its collection’s map.

Edit tool aliases and course text in data/demo.json. Maintain concept spellings and broader topic references in data/topics.json. Run `node scripts/pages.js` to regenerate pages and js/search-data.js. Search runs locally in the browser. With scripts disabled, use Find in the active or archived HTML index.

## Citations

Each permanent page includes APA 7 and IEEE references in its HTML. JavaScript adds a style selector and a plain-text copy button. If the clipboard is unavailable, the page selects the reference for manual copying.

Review the citation fields in [data/demo.json](data/demo.json) alongside the tool record. Keep creators in credit order. Use family and initials for a person or organization for a group. The display author is the fallback. Supply year, version, type, publisher and DOI only when known. Store the DOI as `doi`. The generator uses the original tool URL when the DOI is missing and omits fictional preview URLs. Archived references retain their text.

Keep an author’s supplied wording in `citation.preferred`. It appears first, separately from the generated styles. Verify the generated references with the creator before publication. Adjust the IEEE reference number to match the order in your document.

## Reporting a broken link

On an active or archived permanent page, expand the broken link report. The fictional preview lets you edit a sample message locally. It never opens an email app.

For a real listing, a curator must verify the public address in `contact` and set `contactApproved` to `true`. Clear approval when the address changes. The email link opens a draft in the reader’s mail app. The copyable fields below it are a separate fallback for readers who compose messages manually. A report never changes listing status.

Retired tools keep their permanent pages and citations. The generator omits their contact details, report controls and discovery entries.

## Monthly maintenance

See [local maintenance](docs/maintenance.md) for the fixture schedule, recovery checks and human follow-up.
