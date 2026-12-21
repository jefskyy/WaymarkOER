project-1-referatory/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── config.yml              # Disables blank issues; directs faculty to submit-tool.yml
│   │   └── submit-tool.yml         # Gated faculty submission form (HTML/JS + optional PDF fields)
│   └── workflows/
│       ├── check-submission.yml    # Triggered on new Issue; checks URL for redirects & comments
│       └── sync-referatory.yml     # Weekly/monthly cron; checks live/redirects, scrapes LRMI, updates graveyard
│
├── assets/
│   └── badges/
│       ├── classroom-ready.png     # Rounded square, teal (#1F6E6C), checkmark
│       ├── adoptable-oer.png       # Circular seal, gold (#B4690E), star
│       ├── access-verified.png     # Shield, royal blue (#1D4ED8), accessibility figure
│       └── archived-link.png       # Tombstone, charcoal (#4B5563), X / crack
│
├── data/
│   ├── sources.json                # Master approved list (URLs, canonical LO codes, PDF manual overrides)
│   ├── reviews.json                # Superset: badge tiers, accessVerified, rubric scores, review dates
│   ├── map-data.json               # Auto-generated: active live tools + merged LRMI + badge data
│   ├── graveyard.json              # Auto-generated: tools failing N consecutive checks + author contact
│   └── link-history.json           # Auto-generated state tracker: failure counts & redirect history
│
├── scripts/
│   ├── check_submission.py         # Single-URL checker (HTTP status + 301/302 redirect detector)
│   └── update_map.py               # Batch link checker, redirect detector, LRMI scraper, graveyard mover
│
├── css/
│   └── styles.css                  # Shared styling across Home, About, Contribute, Sitemap, Graveyard
│
├── js/
│   └── map.js                      # Cytoscape.js graph, focus/fade, breathing effect, Arrow/Enter/Esc nav
│
├── index.html                      # HOME: Interactive visual map + link to linear sitemap
├── about.html                      # ABOUT: Project vision, founder affiliation, backup maintainer info
├── contribute.html                 # CONTRIBUTE: How-to, form link, LRMI & license guides, AI helper prompt
├── sitemap.html                    # Accessible linear HTML index (Institution → Major → Course → LO)
├── graveyard.html                  # Archived dead-link tools with last known info & author contacts
├── 404.html                        # Branded fallback page for mistyped URLs
├── robots.txt                      # Search engine indexing rules
├── STATUS.md                       # Auto-generated live/redirect/dead-link dashboard
├── CONTRIBUTING.md                 # Short repo-level contributor rules (mirrors contribute.html)
├── PROJECT_1_SPEC.md               # This AI/maintainer specification document
└── LICENSE                         # Project 1 license (e.g., MIT for code / CC BY 4.0 for docs)