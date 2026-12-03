# Instructions for coding agents

You are building **CCM Compass**, a VS Code extension that gives business, transformation and IT one trusted record of what has been agreed for a product. Read this file first, then the docs in this order:

1. `docs/01-product-brief.md`: what we're building and why
2. `docs/02-functional-spec.md`: every feature, with acceptance criteria
3. `docs/03-architecture.md`: how the pieces fit
4. `docs/04-data-model.md`: files, frontmatter, IDs and states
5. `docs/05-ux-and-copy.md`: how it looks and how it talks (with wireframes in `docs/images/`)
6. `docs/06-policy-checks.md`, `docs/07-answer-quality.md`, `docs/08-onboarding-existing-projects.md`
7. `docs/09-build-order.md`: what to build first, and when a slice is done
8. `docs/10-pilot-measures.md`: how the pilot is judged, and the small exports that support it
9. `docs/11-integrations.md`: Jira, Confluence, web and Teams in the bank environment
10. `docs/12-roles-and-access.md`: access, roles and who approves what
11. `docs/13-quality-and-testing.md`: shift-left QA, testable requirements, test scenarios

## Non-negotiables

- **Only people approve.** Compass drafts, checks, reminds and proposes. It never merges, approves or edits agreed records directly. Approval is enforced by GitHub (branch protection + CODEOWNERS), never by the extension alone.
- **Answer only from the record.** Every answer cites its sources and carries a label: Agreed, Proposed, Mentioned only or Open question. If nothing is recorded, say so and offer to raise a question. Never guess.
- **No git words in the UI.** Users see "proposal", "approve", "agreed", "open question". Never "PR", "commit", "branch", "merge" or "repo".
- **Plain text is the record.** Everything Compass stores is markdown with YAML frontmatter in the project space. No hidden databases.
- **Sensitive originals stay in OneDrive.** Compass stores a text copy and a link, never the original file.
- **The Compass window is the main interface.** Business and transformation users work in it; design for them first. `@compass` in Copilot Chat and the agent-mode tools are a thin extra for developers, built on the same core. Never make a feature available only in Copilot Chat.
- **Quality starts at the requirement.** QA reviews acceptance criteria and writes test scenarios before code, both for the products Compass records and for Compass itself.
- **No MCP.** It's disabled on bank laptops. Reach Jira, Confluence and the web through `src/adapters/` (REST with personal access tokens, the CLI, or the built-in browser hand-off) and Teams only through Power Automate.
- **Light by design.** It runs on each laptop, uses the Copilot model through the VS Code language model API (`vscode.lm`, which works from the window as well as from chat), and the user's GitHub sign-in. No servers, no own model hosting.
- **Deterministic and testable.** Pure functions for parsing, labelling and state changes; unit-test them. Use the answer-quality set in `docs/07-answer-quality.md` before every release.

## Repository layout

- `main`: extension code and these docs
- `gh-pages`: the public overview page, explainer video and their source (`source/`). Don't commit extension code there.

Note: the explainer video on gh-pages shows the Copilot Chat entry point. These docs are current: the Compass window is the main interface.

## When unsure

Prefer the simplest behaviour that keeps the rule true: "If it isn't marked Agreed, it isn't agreed." If a spec here conflicts with that rule, the rule wins; flag the conflict in your PR description.
