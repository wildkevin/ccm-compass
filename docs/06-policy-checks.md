# Policy checks

When Compass drafts a spec it runs it against checklists kept in the shared repo (`ccm-compass-shared/policy/`). Policy owners maintain them in plain words. Compass flags; people clear. Compass never marks a check as cleared on its own.

## Checklist format
`policy/model-risk.md`
```markdown
---
area: model_risk
owner_team: model-risk            # CODEOWNERS team that must approve when flagged
version: 3
---

## MR-1 Changes to model output shown to users
Flag when: the spec changes what an agent writes, shows or recommends to a user.
Ask for: how the output is reviewed before use; whether it is labelled as a draft.
Clear when: the owner confirms the review step, or says it's out of scope.

## MR-2 New data feeding a model
Flag when: a new data source is used as model input.
Ask for: data lineage and an approved use case.
```

Areas in the pilot: `model_risk`, `data`, `compliance`, `security`.

## How a check runs
1. For each rule, Compass asks the model: does the spec trigger "Flag when"? It must quote the spec sentence that triggers it.
2. No quote → not flagged. This keeps checks explainable.
3. Results are written to `policy/SPEC-015.md` in the project space and to the spec frontmatter (`cleared | flag | n/a`).
4. A flag adds the owner team as a required reviewer on the proposal.
5. The owner clears by approving, optionally with a comment that Compass records in the spec history.

A required status check (`compass/policy`) fails while any area is `flag` without an owner approval, so the spec can't become Agreed early.

## Example result
```markdown
---
spec: SPEC-015
checked_at: 2026-11-30T10:12:00+08:00
checklists: {model_risk: 3, data: 2, compliance: 1, security: 2}
---
| Area | Result | Rule | Because |
|---|---|---|---|
| Model risk | Flag | MR-1 | "Every point in the summary links to the ratio behind it" changes agent output. |
| Data | Cleared | – | Uses existing spreading data only. |
| Compliance | Cleared | – | – |
| Security | Cleared | – | – |
```

## Tests
Keep a set of sample specs with expected results in `test/fixtures/policy/`. A change to the prompt or checklist parser must not change expected results without updating the fixture.
