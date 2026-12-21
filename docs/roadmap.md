# WaymarkOER ticket index and handoff

[GitHub Issues](https://github.com/jefskyy/WaymarkOER/issues) holds the live scope, checklist, progress and native blocking relationships. This index records the approved starting dependencies. Update it when the plan changes. Read [AGENTS.md](../AGENTS.md) and [confirmed decisions](README.md) first.

## Milestones

| Milestone | Demonstrable outcome |
| --- | --- |
| v0.1.0 | Local prototype with four fictional records |
| v0.2.0 | Accessible map, Graveyard and search |
| v0.3.0 | Review evidence, citations and licensing guidance |
| v0.4.0 | Faculty submissions and verified updates |
| v0.5.0 | Simulated link maintenance, notifications and escalation |
| v0.6.0 | Locally validated preview and readiness report |

Milestones group work. Only explicit blockers control sequencing. The ready-for-agent label indicates a defined task. Other labels identify frontend, data, automation, accessibility, documentation and governance work.

## Ticket index

| Issue | Deliverable | Milestone | Blocked by issue numbers |
| --- | --- | --- | --- |
| [#1](https://github.com/jefskyy/WaymarkOER/issues/1) | Website shell | v0.1.0 | None |
| [#2](https://github.com/jefskyy/WaymarkOER/issues/2) | First tool card | v0.1.0 | 1 |
| [#3](https://github.com/jefskyy/WaymarkOER/issues/3) | Permanent tool pages | v0.1.0 | 2 |
| [#4](https://github.com/jefskyy/WaymarkOER/issues/4) | Topic registry | v0.1.0 | 2 |
| [#5](https://github.com/jefskyy/WaymarkOER/issues/5) | Accessible resource index | v0.1.0 | 3, 4 |
| [#6](https://github.com/jefskyy/WaymarkOER/issues/6) | Isolated demonstration collection | v0.1.0 | 3, 4 |
| [#7](https://github.com/jefskyy/WaymarkOER/issues/7) | Engineering network | v0.2.0 | 4 |
| [#8](https://github.com/jefskyy/WaymarkOER/issues/8) | Recenter the network | v0.2.0 | 7 |
| [#9](https://github.com/jefskyy/WaymarkOER/issues/9) | In-page tool details | v0.2.0 | 8 |
| [#10](https://github.com/jefskyy/WaymarkOER/issues/10) | Discipline and topic toggle | v0.2.0 | 8 |
| [#11](https://github.com/jefskyy/WaymarkOER/issues/11) | Graveyard network | v0.2.0 | 8 |
| [#12](https://github.com/jefskyy/WaymarkOER/issues/12) | Accessible network interactions | v0.2.0 | 9, 10, 11 |
| [#13](https://github.com/jefskyy/WaymarkOER/issues/13) | Search to tool pages | v0.2.0 | 3, 4 |
| [#14](https://github.com/jefskyy/WaymarkOER/issues/14) | Human assessment checklist | v0.3.0 | 2 |
| [#15](https://github.com/jefskyy/WaymarkOER/issues/15) | Publish assessment details | v0.3.0 | 3, 14 |
| [#16](https://github.com/jefskyy/WaymarkOER/issues/16) | APA 7 and IEEE citations | v0.3.0 | 3 |
| [#17](https://github.com/jefskyy/WaymarkOER/issues/17) | Contributor licensing guide | v0.3.0 | 1 |
| [#18](https://github.com/jefskyy/WaymarkOER/issues/18) | Report a broken link | v0.3.0 | 3 |
| [#19](https://github.com/jefskyy/WaymarkOER/issues/19) | Contribute pathways | v0.4.0 | 1 |
| [#20](https://github.com/jefskyy/WaymarkOER/issues/20) | New resource form | v0.4.0 | 4, 17, 19 |
| [#21](https://github.com/jefskyy/WaymarkOER/issues/21) | Topic suggestions | v0.4.0 | 20 |
| [#22](https://github.com/jefskyy/WaymarkOER/issues/22) | Submission checks | v0.4.0 | 20 |
| [#23](https://github.com/jefskyy/WaymarkOER/issues/23) | Approve a listing | v0.4.0 | 14, 22 |
| [#24](https://github.com/jefskyy/WaymarkOER/issues/24) | Update and retire tools | v0.4.0 | 19, 23 |
| [#25](https://github.com/jefskyy/WaymarkOER/issues/25) | Monthly verification with retries | v0.5.0 | 22 |
| [#26](https://github.com/jefskyy/WaymarkOER/issues/26) | Archive and restore automatically | v0.5.0 | 11, 25 |
| [#27](https://github.com/jefskyy/WaymarkOER/issues/27) | Author notification delivery | v0.5.0 | 25 |
| [#28](https://github.com/jefskyy/WaymarkOER/issues/28) | Third-failure escalation | v0.5.0 | 24, 26 |
| [#29](https://github.com/jefskyy/WaymarkOER/issues/29) | About and Using Waymark | v0.6.0 | 17, 18, 19 |
| [#30](https://github.com/jefskyy/WaymarkOER/issues/30) | Validate the v0.6.0 preview | v0.6.0 | 5, 6, 12, 13, 15, 16, 21, 27, 28, 29 |

## Map acceptance checks

- Home opens directly on a square (1:1) Cytoscape canvas at phone, tablet and desktop widths. Keep the path and controls outside the square (#7–8).
- Arrow keys cycle around the current circle. Enter selects the focused node. Escape dismisses details first, then returns one level at a time (#8, #12). Repeat across both entry points in both collections for #12.
- Tool selection opens an in-page side panel on wide screens, a bottom sheet on tablets or a full-width sheet on phones (#9). Keep the permanent page as a separate link. Restore focus and map position on dismissal.

## Handoff checklist

- Start from the latest issue comment, acceptance criteria and native dependencies. Check the working tree and recent Git history for newer work. Verify closed blockers were completed. Mention any mismatch before proceeding.
- When pausing, leave a handoff on the issue when authorized, or in a local Markdown note under docs/handoffs/ named for the issue number. Record branch, commit or uncommitted paths, completed checks and results, remaining criteria, blockers and the next concrete step. Keep local-only material out of public comments.
- When finishing, link verification evidence and the implementing commit or pull request. Close only after the criteria are met and work is integrated. Check which tickets are newly unblocked. Do not infer permission to publish or merge from this checklist.
- Keep personal guides local and excluded from site output. Earlier commits retain copies. Keep all unpublished Project 2 materials private until the owner approves integration.

## v0.3.0 closeout

GitHub lists Tickets 1–18 as completed. Local main includes all 18 implementations. At closeout, GitHub main was at 0cb7e04 (Ticket 13). The five later implementation commits and this documentation update remain local. See the [verification record](handoffs/18.md).

Ticket 19 is the first item for v0.4.0. Its only blocker, Ticket 1, is complete. Recheck live dependencies when resuming. Do not send email or test delivery, including from previews. Inspect generated text and inert local fixtures only.

## v0.4.0 closeout

GitHub lists [#19](https://github.com/jefskyy/WaymarkOER/issues/19), [#20](https://github.com/jefskyy/WaymarkOER/issues/20), [#21](https://github.com/jefskyy/WaymarkOER/issues/21), [#22](https://github.com/jefskyy/WaymarkOER/issues/22), [#23](https://github.com/jefskyy/WaymarkOER/issues/23) and [#24](https://github.com/jefskyy/WaymarkOER/issues/24) as completed. The [merge into main](https://github.com/jefskyy/WaymarkOER/commit/e88639b59bc7370edc4c06da1561dd0e4234fb86) preserves the reviewed branch at 52a2127. The [main build](https://github.com/jefskyy/WaymarkOER/actions/runs/50896142698) passed regeneration, 54 Node tests, six Python tests and 28 Chrome checks. See the [verification record](handoffs/24.md).

Tickets 25 and 29 now have all prerequisites complete. Pause on main. When authorized to begin v0.5.0, recheck [Ticket 25](https://github.com/jefskyy/WaymarkOER/issues/25) first. Use simulated responses only. Do not send email or test sending it.

## v0.5.0 closeout

GitHub lists Tickets 25–29 as completed. [Merge 6bda826](https://github.com/jefskyy/WaymarkOER/commit/6bda82674d81224f9d8067585c6b0a7ab66c1c9e) integrated the reviewed branch at 9358065, including the compact badge ribbon and Ticket 29 from v0.6.0. The [main build](https://github.com/jefskyy/WaymarkOER/actions/runs/50903801351) passed regeneration, 68 Node tests, six Python tests and Chrome checks for navigation, accessibility and the guides.

See [monthly maintenance](maintenance.md) and the [visitor guide handoff](handoffs/29.md). Follow-ups remain local simulations. Reminder checks used inert text and stored states. No email was sent or tested. No release or deployment occurred.

Pause on main. [Ticket 30](https://github.com/jefskyy/WaymarkOER/issues/30) is open with all ten native blockers completed. Recheck its criteria and dependencies when authorized to start the local preview validation.

## v0.6.0 local preview closeout

GitHub closed [Ticket 30](https://github.com/jefskyy/WaymarkOER/issues/30) as completed after [commit 8ada471](https://github.com/jefskyy/WaymarkOER/commit/8ada4713c082d91a9204baec2b566709920b60f8) passed the [main build](https://github.com/jefskyy/WaymarkOER/actions/runs/50905222768). All 30 roadmap tickets are complete.

The [readiness report](handoffs/30.md) records local results, export isolation and remaining gaps. Run `node scripts/export.js` for an empty, isolated static preview. The working preview retains the four fictional listings. Work is paused at the local preview. No release, public deployment or Project 2 integration occurred.
