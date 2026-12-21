# Reviewing faculty requests locally

The [three pathways](../index.html#contribute) explain what to prepare. GitHub forms and the issue workflow are staged for later integration. Keep submissions closed during preview. Use fictional records only. Do not contact authors, send mail or test delivery.

## Intake

Edit [the form generator](../scripts/forms.js) and [the topic registry](../data/topics.json), then run `node scripts/forms.js`. Generated YAML uses JSON flow mappings. An approved topic needs a stable key, display name and applicable discipline keys. A suggestion alone creates no branch. Discovery starts with the first approved listing.

A new submission uses the public issue body. The workflow recognizes the submission title prefix or public URL heading on opened and edited issues. It validates form answers and reports HTTP status at each hop, followed by metadata presence on success. It checks HTTPS on port 443, pins a public address per hop and follows up to five redirects. It reads up to one million bytes without executing scripts. Inspect the final destination and permissions yourself. A successful report cannot establish ownership, license scope, free access or educational quality.

For HTML, include one embedded resource such as the following.

```html
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"LearningResource","name":"Beam reactions","description":"Explore how a moving load changes support reactions."}
</script>
```

For a PDF or other non-code resource, enter the title and description in the two manual fields. Supply the primary outcome in the issue for either format.

## Curator decision

Keep decision files outside the repository. Use a trusted curator's decision only. Run one decision at a time against the latest records. Review the original issue, destination, citation, public address, consent, source materials and separate license terms against the [rubric](rubric.md). For local exercises use [the synthetic test cases](../tests/curate.test.js).

Prepare JSON with the following fields.

- Set `action` to `submit`, `update` or `retire`. Supply the positive GitHub issue number as `issue`, its complete Markdown as `body` and `approved: true` only after human approval.
- For submissions and updates supply `review` with `human: true`, an ISO calendar `date` and `findings` following [the review records](../data/reviews.json). Every [listing criterion](../scripts/reviews.js) must be Pass. Record additional badge findings only when assessed. The review date also records link verification.
- For HTML submissions copy the reviewed LearningResource name and description to `metadata.name` and `metadata.description`. For a proposed topic supply its approved registry key as `approvedTopic`. Verify all selected discipline pairs first.
- For updates and retirement, the curator records manual author confirmation in `confirmation` with `manual: true`, the same numeric `issue` and the exact existing `address`. This attests to an independent check through the address already on file. The software cannot verify the conversation. Leave the request pending if confirmation is unavailable.
- For an update include the reviewed replacement fields in `changes`. Use `live_url` for the teaching link. A contact replacement also requires `contactConsent: true`. Retirement keeps the citation and page and excludes the tool from discovery and recovery.

Run `node scripts/curate.js PATH_TO_DECISION.json`. Review the diff in sources, reviews and generated files together. The first available ID from WM-000001 through WM-899999 is assigned once. Use a fresh issue for a later change. Replaying an applied issue regenerates output without repeating the change.

## Local verification

Run `node scripts/forms.js`, `node scripts/pages.js`, `node --test` and `python -m unittest discover -s tests`. With Chrome and playwright-core available, run `node scripts/check-contribute.js` and `node scripts/check-access.js`. Set PLAYWRIGHT_CORE to the package directory if installed outside the project. The browser checks inspect form targets offline. No submission, publication or delivery is part of these checks.

## Badge order

The card ribbon shows the newest update on the left. Select a badge to read its verification explanation on About. Both About and Using Waymark link to the full rubric. Swipe or use Tab to reach badges beyond the visible area.

Review badges use the dated human assessment. If only some findings changed, curators can record individual update dates in the review, for example `"badgeDates": {"classroom": "2026-12-12", "access": "2026-12-19"}`. Use the keys `classroom`, `adoptable` and `access`. These dates affect order only. The review findings determine which badges appear.

The Archived badge uses the most recent confirmed failure. A dead link takes priority on a tie or when its archive date is unknown. Quality precedes access on other ties.
