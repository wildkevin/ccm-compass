# UX and copy

## Wireframes
Reference screens in `docs/images/` (illustrative content, FAA example). The dark callouts are annotations, not UI.

| File | Screen | Feature |
|---|---|---|
| `s8-home.png` | **The Compass window (main interface):** record, conversation, Needs you | F0, F2, F3, F7 |
| `s1-ask.png` | Developer entry: `@compass` answer in Copilot Chat | F2 |
| `s2-idea.png` | Idea drafted from plain words (shown in Copilot Chat; same card in the window) | F4 |
| `s3-spec.png` | Spec draft with policy checks panel | F5 |
| `s4-needs-you.png` | Needs you list and approval view | F7 |
| `s5-status.png` | Status view | F3 |
| `s6-ready.png` | Ready check before Jira | F9 |
| `s7-teams.png` | Teams notifications and digest | F10 |

Interactive reference: the overview page on the `gh-pages` branch shows the labels, the four steps and example answers.

## Window layout
- Three panes: record (about 250px), conversation (flexible), Needs you and milestones (about 300px). Below 1000px wide, the right pane folds into a "Needs you" button in the header.
- Answers and drafts are cards in the conversation, never raw markdown dumps.
- One primary button per card, in the Agreed green, and only for the action the user is allowed to take.

## Visual tokens
Match VS Code theming (use theme colours for surfaces and text). Use these only for meaning:

| Token | Light | Use |
|---|---|---|
| Agreed | text `#0B6B5D` on `#E3F2EE` | Agreed label, approve button, success |
| Proposed | text `#9A5800` on `#FFF1DC` | Proposed label, flags |
| Open question | text `#2B59C3` on `#E7EDFA` | Questions |
| Mentioned only | text `#5A6577` on `#EEF0F3` | Evidence-only facts |

Labels are pills with sentence-case text, never icons alone. Provide dark-theme equivalents with the same hue and at least 4.5:1 contrast.

## Voice
- Plain, short, friendly. Write like a helpful colleague, not a system.
- Active voice; say what happens: "Submit idea", "Approve spec", "Raise a question".
- Same name for an action throughout: the button "Approve spec" produces "Approved", never "Merged".
- Never use git words in the UI (PR, commit, branch, merge, repo). Use proposal, approve, agreed, project space.
- Never invent facts. Unknowns become open questions.
- Errors say what happened and what to do: "You don't have access to Pricing Agent. Ask Priya, the curator, to add you."

## Answer format (chat)
```
[Agreed] No. Phase 1 uses financial statements and facility data only. Covenant data moves to phase 2.
  Sources: DEC-007 (agreed 3 Nov by Grace) · SPEC-004
[Mentioned only] The October kickoff deck still lists covenant data. It was written before the decision.
  Sources: Kickoff deck, 18 Oct
```
- Lead with the direct answer.
- One label per statement; at least one source per statement.
- Offer one next action when useful: "Raise a question", "Draft a proposal".

## Empty and edge states
| Situation | Copy |
|---|---|
| Nothing recorded | "Nothing recorded on this yet. Want me to raise a question with Priya?" |
| Conflict found in new evidence | "Slide 9 says April 2027, but REQ-014 (Agreed) says 15 March. Draft a proposal to update it?" |
| Not allowed to approve | Hide the button; show "Waiting for Priya" |
| Model unavailable | "Copilot isn't available right now. You can still browse the record and your to-dos." |
