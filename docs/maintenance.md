# Local monthly maintenance

Run `node scripts/maintenance.js` to see the schedule, pending reminder text and open follow-ups. An empty report is expected for the demo collection. The command reads approved sources and never opens a network connection. No scheduled job runs during the preview.

Run `node --test tests/maintenance.test.js` for a complete simulation in temporary files. The tests use fictional addresses, inspect draft data and never invoke a provider.

## Replay a fixture

In a disposable preview with a fictional approved listing, run `node scripts/maintenance.js PATH_TO_EVENT.json` once per observation. Supply the approved ID and exact URL. For example, a January observation could contain the following fields.

```json
{
  "id": "WM-000001",
  "url": "https://example.invalid/beam",
  "cycle": "2027-01",
  "at": "2027-01-01T00:00:00.000Z",
  "status": 404
}
```

Use one writer at a time. The command persists observations in data/link-history.json and rebuilds pages and search. The next invocation reads the stored due time. Keep the original cycle across month boundaries. Retry at two minutes and 12, 24 and 36 hours from the first failure. Each run consumes at most one due observation. After a delayed check, the next failure retry is at least two minutes away. A verified recovery can end the cycle immediately. A pending retry can cross a month boundary within the original 36-hour window. Blocked checks beyond that window yield to the next monthly cycle. Access blocks, checker outages and uncertain results defer the decision. For a checker outage supply `"error": "outage"`. For a resource timeout use `"error": "timeout"`.

The fifth failure archives the listing. A 200 response must include a matching `finalUrl` and the approved title in `title` or the Waymark ID in `resourceId`. Recovery resets the streak. A changed URL requires [curator approval](curation.md). A retired tool stays outside all future checks.

## Human follow-up

The third consecutive failed month creates a single local follow-up reference. Recovery or confirmed retirement closes it. Refer to the existing author contact when reviewing requests. History stores reminder status separately from contact details.

The preview only renders reminder text. No mail transport is installed. A future integration would need explicit enablement, a dedicated verified sender, monitored replies, durable claims and a provider that respects the monthly key. Claimed and error records require human review. Do not send or test sending mail.
