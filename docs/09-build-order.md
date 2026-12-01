# Build order

Build in thin slices. Each slice must be usable on its own by the pilot teams. No dates here; sequence only.

| Slice | What people can do | Features |
|---|---|---|
| 1. Read the record | Sign in, open the Compass window, pick a project, browse items, ask and get labelled, cited answers | F0, F1, F2, F3 (read-only status) |
| 1b. Measures | Answer log from day one; stats export and answer sample | F13 |
| 2. Propose | Draft an idea from plain words, raise a question, add evidence; all become proposals | F4, F6, F8 |
| 3. Approve | See Needs you, approve or request changes, Agreed history recorded | F7, branch protection, CODEOWNERS |
| 4. Specs and checks | Turn an accepted idea into a spec, run policy checks, flags route to owners | F5, policy gate |
| 5. Hand-off and nudges | Ready check, create Jira stories, Teams notifications and weekly digest | F9, F10 |
| 6. Onboarding | Import existing material, starting record, conflict list | F11 |
| 7. Developer extras | `@compass` in Copilot Chat and `compass_*` tools in agent mode, as thin adapters over the core | Chat entry, agent tools |

Slices 1, 1b, 2 and 3 are the minimum for the pilot to start: the answer log must exist before the first answer is given. 4–6 should land during the pilot.

## Definition of done (every slice)
- Works on a clean laptop with only VS Code, Copilot and a GitHub sign-in.
- Acceptance criteria in `02-functional-spec.md` pass, with tests for the deterministic parts.
- No git words in any UI string (`npm run lint:copy` checks a word list).
- Eval set passes with zero invented IDs (`npm run eval`) for any slice that touches answers.
- Screens match the wireframes in spirit; copy follows `05-ux-and-copy.md`.
- README updated with anything a pilot user needs to know.
