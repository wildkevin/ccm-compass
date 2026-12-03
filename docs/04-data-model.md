# Data model: the project space

One private GitHub repo per product. Only `main` holds Agreed items. Everything is markdown with YAML frontmatter.

```
<project-space>/
├── AGENTS.md            # how Copilot should behave in this repo (generated from template)
├── project.yaml         # name, phase, milestones, recurring meetings and note-takers
├── people.yaml          # people, roles, backups, who approves what (see 12-roles-and-access.md)
├── context/             # background, stakeholders, glossary pointers
├── ideas/IDEA-034.md
├── specs/SPEC-015.md
├── decisions/DEC-007.md
├── questions/Q-011.md
├── tests/SPEC-015.md   # test scenarios (see 13-quality-and-testing.md)
├── evidence/2026-11-30-workshop-deck.md
├── policy/              # results of policy checks per spec (written by Compass)
├── status.md            # generated
└── .github/
    ├── CODEOWNERS       # generated from people.yaml; never hand-edited
    └── workflows/       # status, policy and approval checks
```

## IDs
`IDEA-`, `SPEC-`, `DEC-`, `Q-` followed by a zero-padded counter per project (`IDEA-034`). Test scenarios use `TS-<spec number>-<nn>` (`TS-015-01`). Acceptance criteria and non-functional requirements are numbered inside a spec (`AC-1`, `NFR-1`) so scenarios can cite them. Next ID = max existing + 1, computed at proposal time; collisions are resolved by renumbering in the proposal before merge.

## Labels are derived, not stored
| Where the item is | Label |
|---|---|
| On `main` with `status: agreed` | Agreed |
| In an open proposal, or `status: proposed` | Proposed |
| Only in `evidence/` | Mentioned only |
| `questions/` with `status: open` | Open question |

## Frontmatter schemas

### Idea
```yaml
id: IDEA-034
title: Show which ratios drove the credit summary
status: proposed        # proposed | accepted | declined
raised_by: grace
raised_at: 2026-11-30
product_owner: priya
```
Body sections (required): Problem, What better looks like, Who and what is affected, Constraints, Open questions.

### Spec
```yaml
id: SPEC-015
title: Show the ratios behind the credit summary
idea: IDEA-034
status: proposed        # proposed | agreed | superseded
owner: priya
acceptance_confirmed_by: grace   # set when business confirms
testability_confirmed_by:        # set when QA confirms
tests: tests/SPEC-015.md
policy:
  model_risk: flag      # cleared | flag | n/a
  data: cleared
  compliance: cleared
  security: cleared
jira: []                # filled by Ready check
agreed_by:              # set by workflow on merge
agreed_at:
```
Body sections (required): Requirements (numbered), Acceptance criteria, Non-functional requirements, Out of scope, Sources.

### Decision
```yaml
id: DEC-007
title: Phase 1 data sources
status: agreed
decided_by: grace
decided_at: 2026-11-03
supersedes: []
sources: [evidence/2026-11-02-workshop-notes.md]
```

### Question
```yaml
id: Q-011
title: Access approval for limits data
status: open            # open | answered | withdrawn
asked_by: wei
owner: cdo-office
asked_at: 2026-11-21
target: 2026-11-28
answer:                 # link to the decision/spec change that answered it
```

### Evidence
```yaml
title: Workshop deck, 30 Nov
source: pptx            # pptx | docx | xlsx | pdf | html | md | zoom-notes | confluence | jira
original_link: https://onedrive.example/...   # never the file itself
added_by: grace
added_at: 2026-11-30
pre_compass: false      # true for material imported during onboarding
```
Body: converted text with page/slide markers (`<!-- slide 9 -->`) so conflicts can cite locations.

## status.md (generated)
Phase, counts, milestones with status, blockers (open questions past target with owner and age), pending approvals, agreed changes in the last 7 days. Never edited by hand.
