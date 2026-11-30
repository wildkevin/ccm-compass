# Instructions for coding agents

You are building **CCM Compass**, a VS Code extension that gives business, transformation and IT one trusted record of what has been agreed for a product. Read this file first, then the docs in this order:

1. `docs/01-product-brief.md`: what we're building and why
2. `docs/02-functional-spec.md`: every feature, with acceptance criteria
3. `docs/03-architecture.md`: how the pieces fit
4. `docs/04-data-model.md`: files, frontmatter, IDs and states
5. `docs/05-ux-and-copy.md`: how it looks and how it talks (with wireframes in `docs/images/`)
6. `docs/06-policy-checks.md`, `docs/07-answer-quality.md`, `docs/08-onboarding-existing-projects.md`
7. `docs/09-build-order.md`: what to build first, and when a slice is done

## Non-negotiables

- **Only people approve.** Compass drafts, checks, reminds and proposes. It never merges, approves or edits agreed records directly. Approval is enforced by GitHub (branch protection + CODEOWNERS), never by the extension alone.
- **Answer only from the record.** Every answer cites its sources and carries a label: Agreed, Proposed, Mentioned only or Open question. If nothing is recorded, say so and offer to raise a question. Never guess.
- **No git words in the UI.** Users see "proposal", "approve", "agreed", "open question". Never "PR", "commit", "branch", "merge" or "repo".
- **Plain text is the record.** Everything Compass stores is markdown with YAML frontmatter in the project space. No hidden databases.
- **Sensitive originals stay in OneDrive.** Compass stores a text copy and a link, never the original file.
- **Light by design.** It runs on each laptop, uses the Copilot model through the VS Code language model API, and the user's GitHub sign-in. No servers, no own model hosting.
- **Deterministic and testable.** Pure functions for parsing, labelling and state changes; unit-test them. Use the answer-quality set in `docs/07-answer-quality.md` before every release.

## Repository layout

- `main`: extension code and these docs
- `gh-pages`: the public overview page and explainer video only. Don't commit code there.

## When unsure

Prefer the simplest behaviour that keeps the rule true: "If it isn't marked Agreed, it isn't agreed." If a spec here conflicts with that rule, the rule wins; flag the conflict in your PR description.
