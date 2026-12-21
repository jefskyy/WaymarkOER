# WaymarkOER small edits

Use this guide alongside [AGENTS.md](AGENTS.md) for a focused change to an existing feature. A small edit does not start the next roadmap ticket. For ticket work, follow the [handoff checklist](docs/roadmap.md#handoff-checklist).

## Get oriented

Read [README.md](README.md), [GLOSSARY.md](GLOSSARY.md) and [confirmed decisions](docs/README.md) before editing. Confirmed decisions take precedence over draft specifications. Check `git status -sb` and `git log -3 --oneline`. Preserve unrelated changes.

WaymarkOER is a static index of externally hosted teaching tools. Open [index.html](index.html) directly for a local preview. Faculty maintain the resources. People approve listings, substantive changes and badges. A tool keeps its Waymark ID and permanent page when its address or availability changes.

## Find the editable source

| Change | Edit here | What to check |
| --- | --- | --- |
| Badge image or meaning | [assets/](assets/), [scripts/assessment.js](scripts/assessment.js) | The artwork and descriptions are shared by cards, About, Using Waymark and the rubric. |
| Card layout or ribbon | [css/styles.css](css/styles.css), [scripts/pages.js](scripts/pages.js) | Check a map panel and its permanent page at phone and desktop widths. |
| Navigation, shared header or footer | [index.html](index.html) | Regenerate the pages that copy the shared markup. Check links from nested tool directories. |
| Contribute copy and links | [index.html](index.html) | Check `#contribute`, `#submit`, `#update` and `#retire`. |
| GitHub form questions or topic choices | [scripts/forms.js](scripts/forms.js), [data/topics.json](data/topics.json) | Regenerate the issue templates. Check that the parser still understands submitted answers. |
| Licensing page copy | [docs/licensing-body.html](docs/licensing-body.html) | Regenerate and check the link from Contribute. |

**The homepage mixes source and generated HTML.** Edit the surrounding copy directly. The generator replaces everything between each matching pair of `selection`, `about` and `using` start and end comments. Keep the markers intact. Regenerate permanent tool pages, maps, indexes, the rubric, the licensing page and `js/search-data.js` from their inputs.

## Three common patches

### Replace a badge

For a like-for-like replacement, keep the filename and format. For a new filename, update the `artwork` mapping and the expected path in [tests/assessment.test.js](tests/assessment.test.js). Check extension-specific sizing in the stylesheet. Verify the artwork loads from both the homepage and a nested page such as [Teapot Truss](wm-900001/index.html).

Keep the ribbon compact and newest first. Each icon needs meaningful alt text and a link to the matching About explanation. Check that Archived identifies a dead link. Keep [review findings](data/reviews.json) and [eligibility rules](scripts/reviews.js) unchanged for artwork edits. Use a hypothetical test fixture to preview unearned badges.

### Change a URL

First identify which address the request concerns. Run `git grep -n -F -- 'old-address'` with the actual old address. Review matches individually so historical records and unrelated links stay intact.

- **Waymark website.** The preview uses relative links and has no configured public base URL. Keep internal paths working from both the root and nested pages. Changing a displayed link does not authorize DNS, hosting or deployment changes.
- **GitHub submission destination.** Update the three form links in the homepage as applicable. Check the exact URLs in [scripts/check-contribute.js](scripts/check-contribute.js) and [tests/collections.test.js](tests/collections.test.js). Preserve the template query strings.
- **Faculty tool.** Follow the [curator workflow](docs/curation.md) for an approved `live_url` change. Confirm through the existing author contact and retain the ID. Leave the request pending without confirmation. Fictional records belong in [data/demo.json](data/demo.json) and use `https://example.invalid` destinations.

### Update Contribute

Keep submission, update and retirement instructions separate. Preserve public-contact disclosure, human review, existing-contact verification and the closed-preview notice. If a section ID changes, update its incoming links, skip link and target selectors in the stylesheet. Inspect form destinations locally without submitting an issue.

## Verify and finish

Run the relevant generators from the repository root before testing. A copy-only change outside generated regions may need no regeneration.

```powershell
node scripts/forms.js
node scripts/pages.js
node --test
python -m unittest discover -s tests
git diff --check
git status -sb
```

For navigation or layout changes, run the relevant Chrome checks below. Set `PLAYWRIGHT_CORE` to the absolute playwright-core package directory if installed outside Node’s search path.

```powershell
node scripts/check-contribute.js
node scripts/check-guides.js
node scripts/check-access.js
```

Check keyboard focus, reduced motion and the script-free route from the HTML index to a permanent page. Keep active and Graveyard maps, indexes and search consistent. Review the diff, include any new assets and regenerated outputs, and report checks that could not run.

Keep the change local unless the user requests a push or other GitHub action. Do not send or test sending email, deploy, release or connect Project 2 as part of a patch.
