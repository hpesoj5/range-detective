# Range Detective

Daily NLH range reading for Reddit, built on the official Devvit React starter. [SPEC.md](SPEC.md) is the product contract; [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) tracks implementation and verification. [ENGINEERING.md](ENGINEERING.md) explains the logic, state, edge cases, verification and correctness/performance/security review, and is updated each iteration.

Requires Node 24+ and installed project dependencies (`npm install`).

- `npm run test:types` — strict TypeScript checks
- `npm run lint` — ESLint
- `npm run test:unit` — combo, blockers, cutoff and fixture checks
- `npm run build` — client/server production bundles
- `npm run login` — authenticate Devvit
- `npm run dev` — Devvit playtest on the configured development subreddit

For a development preview, run the playtest and use the moderator **Create a new post** menu item, then **Open hand**. Newly created posts bind to the fictional `rd-2026-11-29` fixture using public postData containing only its ID. Original counter posts are unsupported. Installation no longer automatically publishes a post. Production daily publishing and duplicate prevention are pending: do not use this development menu as the final daily operator workflow.

Current increment supports a server-redacted viewer and local range editing. No persistence or submission is exposed yet. Participant switching preserves separate drafts, brushes and undo histories in React memory. Refreshing or closing the game discards them. The full fixture and showdown remain in the server bundle; the client receives only events through the selected participant's last explicit action. Both views share that response. Street navigation changes the displayed history, while blockers always use the analysis cutoff board.

Combination IDs concatenate cards in descending rank order (`AKQJT98765432`), then suit order (`shdc`); enumeration never depends on the board. Colors are accompanied by category text in the palette, exact-combo editor and cell accessible descriptions.

Deployment commands remain those provided by the starter (`npm run deploy`, `npm run launch`). Deployment and live Reddit playtesting have not been performed. See the status checklist before attempting a release.
