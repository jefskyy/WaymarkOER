# Tool review rubric

Every card links to this rubric. A human reviewer verifies the criteria and records the date and findings. Display only the highest earned quality badge. Accessibility is assessed independently. Link status describes availability.

## Listed

Record Pass, Needs Attention or Not Applicable per criterion. All applicable criteria must pass for a badge. Show the human review date. No renewal at launch.

Verify HTTPS, free access without a forced login, a clear learning objective, public author contact, applicable licenses and the absence of invasive tracking or ads. Baseline listings have no quality icon.

## Classroom Ready

The teal rounded square with a white checkmark (#1F6E6C) indicates that the tool meets Listed criteria and all of the following conditions.

- The page states the learning objective.
- Interactive simulations provide an obvious reset or restore-defaults control.
- Brief instructions include two or three guiding questions.
- The tool works on standard laptop and projector screens.

## Adoptable OER

The gold rosette with a white star (#B4690E) indicates that the tool meets every Classroom Ready criterion and all of the following conditions.

- Visible licenses permit adaptation. No NoDerivatives restriction applies.
- The page credits the author and gives a last-updated date.
- A working source link provides editable files.
- The tool avoids fragile plugins and dependencies.

## Access Verified

The blue shield with a white accessibility figure (#1D4ED8) may appear alone or alongside either quality tier.

- Test every control by keyboard using Tab, Enter and arrow keys as applicable.
- Verify readable contrast and a second cue wherever color conveys meaning.
- Check accessible names for controls and screen-reader output for changing values.
- Check for rapid flashing and verify that continuous motion can be paused or reset.

## Archived Link

The charcoal tombstone with a light gray X (#4B5563) appears in the Graveyard and on archived pages. Preserve public contact and notify the author after the first confirmed failure. Alert the maintainer only after the third consecutive failed month.

Use the approved descriptions in section 5 of the project specification for quality and accessibility icons in both alt and title text. For the revised archive policy use “This resource was unavailable at its last monthly check. You can contact the author below to ask about access.”

## Recording a review

Curators record findings by Waymark ID in [data/reviews.json](../data/reviews.json). The four preview entries are fictional. Set `human` to `true` only for a human assessment and enter its calendar date as `YYYY-MM-DD`. Use the [checklist keys](../scripts/reviews.js) under `findings`. The Listed group includes the required human proofreading check.

Record Pass, Needs Attention or Not Applicable for each item. Use Not Applicable only when the criterion does not apply, such as a reset control for a static document. Leave untested items unanswered. A group needs at least one Pass. Missing or unrecognized findings and Needs Attention prevent that group from qualifying. Quality tiers build on one another. Access Verified is evaluated separately.

Run `node --test tests/reviews.test.js` to check eligibility rules and `node scripts/pages.js` to refresh the preview. Eligibility leaves approval with the curator.
