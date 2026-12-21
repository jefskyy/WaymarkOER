# WaymarkOER

WaymarkOER helps instructors and students find teaching resources by learning outcome. Faculty host their own materials. Curators review submissions and connect approved tools to courses across institutions.

The planned GitHub Pages site will offer an interactive map and a searchable linear HTML index. Both should lead to the same resources.

## Getting started

To resume work in a new project chat, ask “Pick up ticket N using AGENTS.md” or “Resume the next unblocked ticket.” See the [ticket index and handoff checklist](docs/roadmap.md) and [live GitHub backlog](https://github.com/jefskyy/WaymarkOER/issues). The planned endpoint is a local v0.6.0 preview.

Open [index.html](index.html) locally in a modern browser. The static preview needs no installation, server or build. Use Tab and Enter to visit all five views. Search and submissions are informational previews. See [the project guide](docs/README.md) for upcoming features.

See the [glossary](GLOSSARY.md) for project terminology and [AGENTS.md](AGENTS.md) for working conventions.

## Permanent tool pages

Open [Teapot Truss](wm-900001/index.html) directly, even with scripting disabled. The lowercased Waymark ID determines the directory. Keep that ID when updating the external link.

Edit the example records in `data/demo.json`. Run `node scripts/pages.js` to refresh the marked card region in the homepage and regenerate the standalone pages using the shared header and footer. Run `node --test tests/pages.test.js` to check the generated files. Node is only needed for maintenance.
