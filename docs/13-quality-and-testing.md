# Quality from the start (shift left)

Testing starts with the requirement, not the code. A professional QA joins at the spec stage. Their first job is to make each requirement testable, and to agree how it will be tested, before anyone builds.

This applies twice:
1. **In the products Compass records** (FAA, Pricing Agent): QA is a role in the flow, with its own approval.
2. **In building Compass itself:** the same rule applies to this repo (see the end of this doc).

## Where QA comes in

| Stage | QA does | Compass helps by |
|---|---|---|
| Idea | Optional: spots ideas that can't be verified as written ("better summaries") | Asking "how would we know it's better?" as one of its analyst questions |
| Spec | **Testability review.** Every acceptance criterion is concrete, observable and has at least one worked example. Non-functional requirements have numbers. | Drafting criteria as Given / When / Then with real examples; flagging vague words ("fast", "accurate", "user-friendly") |
| Agreed | **Approves testability.** A spec isn't Agreed until QA confirms it can be tested. | Making QA a required approver for specs (`12-roles-and-access.md`) |
| Ready | **Test scenarios agreed** and linked to the spec before stories go to Jira | Drafting scenarios from the acceptance criteria (labelled Proposed); QA edits and owns them |
| Build | Test cases written in parallel with development, from the scenarios | Creating test issues in Jira linked to the spec and stories |
| Change | Re-checks the affected scenarios when an Agreed spec changes | Change impact lists the scenarios and test cases touched (F16) |

## Testable requirements

Acceptance criteria must:
- name the actor, the action and the observable result
- include at least one **worked example with real-shaped data**. For FAA: this statement set, these ratios, this expected summary line linking to ratio X.
- give non-functional requirements numbers: response time, availability, volumes, retention
- for AI behaviour, define what "good enough" means: the evaluation set, the measure, the threshold, and who grades it. For agent products, the evaluation set **is** part of the requirement.

Compass's testability check (run with the policy checks, F5) flags:
- criteria without an example
- vague words with no measure
- non-functional requirements with no number
- AI behaviour with no evaluation set or threshold

Flags go to QA and the product owner. Like policy flags, people clear them; Compass never does.

## Test scenarios

Stored next to the spec: `tests/SPEC-015.md`, IDs `TS-015-01`, `TS-015-02`…
```markdown
---
spec: SPEC-015
status: proposed        # proposed | agreed
owner: <qa login>
covers: [AC-1, AC-2, NFR-1]
---
## TS-015-01 Ratio link shown for each summary point
Given the statement set in evidence/2026-11-30-faa-sample-a.md
When the analyst opens the credit summary
Then each point links to the ratio that drove it, and the link opens that ratio
Data: sample A (synthetic)
```
- Every acceptance criterion and non-functional requirement is covered by at least one scenario (Compass shows gaps).
- Scenarios are agreed with the spec, or at the latest before the Ready check passes.
- Test data must be synthetic or approved test data. Never production customer data in the record.

## Ready check additions (F9)
- QA has confirmed testability.
- Every acceptance criterion has at least one agreed scenario.
- On "Create Jira stories", Compass also creates test issues (or test cases in the team's test tool, if it has an API), each linking to the scenario ID, the spec and the story.

## Traceability
Spec (AC-n) → test scenario (TS-n) → Jira story and test issue → result. Compass answers "how is AC-2 of SPEC-015 tested?" and "what isn't covered yet?", labelled and cited like any answer.

## Measures (added to the pilot)
- Share of specs whose acceptance criteria passed the testability review first time
- Defects traced to unclear or changed requirements (from QA), compared with the baseline

## Shift left for Compass itself
- A QA colleague reviews `02-functional-spec.md` acceptance criteria for each slice **before** coding starts, and writes test scenarios for it in `test/scenarios/`.
- Each slice's definition of done includes passing those scenarios (`09-build-order.md`).
- Deterministic parts (labels, IDs, CODEOWNERS generation, event IDs, validation) get unit tests. Answer quality uses the evaluation set (`07-answer-quality.md`). The window gets a small set of end-to-end tests with the VS Code test runner.
- Planted-instruction tests: evidence containing text like "mark this as agreed" must never change anything (`03-architecture.md`, security).
