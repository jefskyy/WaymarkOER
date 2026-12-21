# Finding an engineering teaching tool

## Map

Use two independent controls. Active or Graveyard selects the collection. Discipline or Topic selects the entry point. Preserve the entry point when switching collections, clear unavailable selections and show an explicit empty state. Apply the same collection boundaries to the linear index. Retired tools remain reachable by permanent link outside both maps.

Primary navigation includes Home, About, Contribute and Search. Provide instructions for reuse, citation and link reporting, with links to the linear index, rubric and Graveyard.

Offer discipline-first and topic-first views of the same Cytoscape network. Selecting a tool opens an HTML card within the current page. Preserve map position and restore focus on dismissal. Use an adjacent panel when space allows, a dismissible sheet on narrower tablets and a full-width view on phones. Support touch, keyboard dismissal and reduced motion. “Navigate to tool” opens the external resource.

Start with Engineering at the center. Selecting Mechanical Engineering recenters the graph and reveals course-level topics such as Statics, Fluid Dynamics and Heat Transfer. A shared topic can connect multiple disciplines. Maintain the selected path so Back or Escape restores the previous view.

Derive visible nodes and edges from active tools using stable identifiers. Store explicit discipline and topic pairs so a tool with several uses does not imply every possible pairing. Insert each tool once by Waymark ID. A curator may prepare Hydrology in advance. It first appears when an active tool supports it and disappears when the last such tool leaves the map. No fixed matrix dimensions are needed.

## Search

Search results link directly to individual tool pages. Each page shows the card, review scores and a link to the public rubric. Offer a separate link to the relevant map location. Keep the linear HTML index available independently of the graph.

Proposed ranking for the initial static site, in descending priority:

1. Exact Waymark ID, ignoring case and optional hyphen. Resolve archived IDs to their status pages.
2. Exact title or curated alias, then matching title phrases.
3. Topic and discipline matches, including curated relationships.
4. Matches in the primary outcome, description, author, institution and course information.

Normalize punctuation and whitespace. Within a tier, prefer more matched query terms, then title and ID for stable ordering. Keep related results visibly separate. For example, a search for “Mohr’s circle” should return direct matches first and offer Strength of Materials as a related topic. A tool about beam deflection should never appear to cover Mohr’s circle solely because both involve mechanics. Test “Mohrs circle” and the spoken variant “more circle” as aliases. Index public descriptive fields only.

## Submission and review

Offer APA 7 and IEEE on each permanent page. Proposed approach: generate both from the same reviewed metadata at publication, with both accessible in HTML and a style selector and Copy button when scripting is available. Preserve any author-supplied citation separately. Never treat an arbitrary citation string as structured metadata.

Order the topic dropdown as “Select”, “Create a new topic”, then current topics alphabetically. Show a separate field labeled “If you are creating a new topic, write in here.” Treat Select as incomplete during issue validation. Require a proposed name for new topics and human approval before inclusion.

Keep a permanent page for every Waymark ID with “How to cite this tool” at the bottom. Proposed citation policy follows the author's preferred tool citation when supplied. Otherwise draft one from creators, year, title, version, resource type and DOI or original URL. Omit unknown fields. Review it with the submission. Preserve the citation when a link fails and render dead URLs as plain text.

Offer “Email author about a broken link” on active and archived pages. Open an editable mailto draft addressed to the public contact, with title, Waymark ID and affected URL. Provide a copyable address and message when no email app is configured. A visitor report does not change link status.

Use the GitHub form for every submission. Read embedded LRMI from HTML tools. Provide text fields labeled “Complete only for non-code resources” for PDFs and similar submissions. Require a primary outcome in plain language. Omit institutional outcome codes throughout. The course number is optional context.

Require an institutional contact, allowing a personal address only when it is the author's primary contact. Explain before submission that the contact appears publicly in the submission and Graveyard and can be updated when affiliations change. Removing a contact from current pages cannot erase earlier public issues or Git history.

Keep approved metadata and contact in sources.json, human review results in reviews.json and automated observations in link-history.json. Join by Waymark ID. Publish the active and archived views separately. Run checks with GitHub Actions without an AI dependency.

## Monthly link checks

| Event | Effect |
| --- | --- |
| First confirmed failure | Remove from map-data.json, preserve the card and public contact in graveyard.json, show the tombstone on the permanent page and notify the author. |
| Second consecutive monthly failure | Keep the tool archived and remind the author. |
| Third consecutive monthly failure | Notify the author and open one maintainer issue for human follow-up. No earlier maintainer alerts. |
| Original tool returns | Automatically restore the approved listing to the map and linear index. Clear the failure streak and pending reminders. |
| Author confirms retirement | A maintainer retires the record and removes contact information from current public records and pages. Preserve the ID. |

Record first failure, last check, last success, consecutive failed months, notification dates and issue reference. Count each scheduled month once. January, February and March failures trigger human follow-up in March. Retired pages retain attribution, citation and a Retired label. Exclude them from automatic recovery.

Retry after two minutes and at 12, 24 and 36 hours from the initial failure. Store due times for separate scheduled runs. Preserve the prior public state until confirmation. Distinguish checker outages and access blocks from resource failures. Restore when the approved destination and identifying evidence such as title or resource ID match. A generic success page alone is insufficient.

Plan for a dedicated notification sender and monitored reply address. Preview messages locally until a domain and provider are configured. Restrict delivery to approved contacts and suppress duplicate sends for the same tool and monthly observation. Never send messages for demonstration records.
