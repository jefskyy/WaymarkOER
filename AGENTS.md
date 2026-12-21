# Working on WaymarkOER

## Resume a ticket in a new chat

1. Read the project guides below and [the ticket handoff](docs/roadmap.md). Check git status, current branch, recent commits and any unfinished changes. Preserve unrelated work.
2. For “ticket N”, open the linked GitHub issue, its comments and native blockers. Check the latest handoff and related branch or pull request before editing. For “next ticket”, resume unfinished work first, then choose the lowest open ticket whose blockers are completed.
3. Treat ready-for-agent as a specification label. Check actual dependency state. If blocked, identify the outstanding prerequisite. If GitHub is unavailable, report that live status is unverified.
4. Follow the handoff checklist at each stopping point. Keep implementation, verification and remaining work recoverable without chat history.

The roadmap ends at v0.6.0, a local preview. No public deployment, release, real email or connection to Project 2 is authorized by completing a ticket.

- Use external/voice.md for documentation and public copy and external/reasoning.md for arguments and design recommendations when available locally.
- Follow the confirmed decisions in docs/README.md where they supersede earlier drafts.

- Read README.md, GLOSSARY.md and docs/README.md before making changes. Check the linked drafts for requirements relevant to the task.
- Keep the hub static and faculty resources externally hosted. Preserve human approval of listings and badges.
- Keep the map and linear index consistent. When navigation changes, check keyboard access, reduced motion and the HTML path to a tool.
- Keep curator input separate from generated files. Once generators exist, change their inputs or logic and verify regenerated output.
- Record agreed terminology in GLOSSARY.md. Document consequential architecture trade-offs in docs/adr/ when settled. Flag conflicting draft requirements before implementing them.
- Keep changes focused on the agreed ticket. Run available checks and report what remains unverified.
