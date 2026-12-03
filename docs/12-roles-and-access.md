# Roles and access

Roles are what make "Agreed" mean something: an item is only Agreed if the people with the right to decide approved it. Keep it light. Compass is not an access management system.

There are two layers.

## Layer 1: access (who can get in)

Use the bank's normal access process. Don't build one.
- Each project space has a GitHub team (for example `ccm-compass-faa`), ideally fed by the bank's access request groups.
- Compass only reads what GitHub says. Open the window and you see the projects you can access, nothing else.
- Removing someone from the group removes access. Their history stays in the record.
- **Business users need GitHub accounts.** Developers have them; business and transformation colleagues may not. Seats may need requesting and may cost money. Check this in week 0 for everyone in the pilot.

## Layer 2: decision rights (who approves what)

### Roles
| Role | Typically | Can do |
|---|---|---|
| Contributor | Everyone on the project | Ask, raise ideas and questions, add evidence, comment. Proposing stays open to everyone. |
| Product owner | Transformation PO | Accept ideas; final approval that makes a spec Agreed |
| Business owner | Business lead | Confirm scope and acceptance criteria; own business decisions |
| Tech lead | IT lead | Confirm feasibility and non-functional requirements; own technical decisions |
| QA lead | Professional tester | Confirm acceptance criteria are testable; own test scenarios; re-check scenarios when an Agreed spec changes |
| Policy owners | Model risk, data, compliance, security | Approve only when their area is flagged; shared across projects |
| Curator | The PO or a BA | Keep the record tidy, run onboarding, add people, look after the Teams flow. Not an extra approver by default. |
| Admin | One or two IT people | Repo settings and branch protection. Not a business role. |

### Who approves what (default)
| Item | Approved by |
|---|---|
| Idea accepted | Product owner |
| Spec Agreed | Product owner, with business owner confirming acceptance criteria, QA confirming testability and tech lead confirming feasibility |
| Test scenarios agreed | QA lead, with product owner |
| Decision | The named decider for that kind of decision (scope → business owner, technical → tech lead, priority → product owner), agreed up front |
| Policy flag cleared | That area's policy owner |
| Question answered | The question's owner |
| Evidence added | No approval needed (evidence is never Agreed) |
| Change to people or roles | Product owner, or the sponsor if it changes the product owner |

### Rules
- **Every role has a backup.** Any one of the role holder and the backup can approve, so leave doesn't block work.
- **Approvers see only what's theirs,** with the reason: "You're the business owner for FAA scope."
- **Roles are part of the record.** Changing who approves is a proposal with history, so you can show not only who approved, but that they had the right to.
- Keep required approvers few. If a spec needs more than four people, the split of decision rights is probably wrong.

## How it's stored

`people.yaml` in each project space:
```yaml
people:
  - name: Grace
    email: grace@example.com
    github: grace-l
    roles: [business_owner]
    backup: lena-h
  - name: Priya
    email: priya@example.com
    github: priya-s
    roles: [product_owner, curator]
    backup: kasia-m
  - name: Mei
    email: mei@example.com
    github: mei-c
    roles: [qa_lead]
    backup: jun-t
  - name: Arjun
    email: arjun@example.com
    github: arjun-r
    roles: [tech_lead]
    backup: wei-z

decision_rights:
  idea: [product_owner]
  spec: [product_owner, business_owner, qa_lead, tech_lead]
  tests: [qa_lead, product_owner]
  decision:
    scope: business_owner
    technical: tech_lead
    priority: product_owner
  people: [product_owner]
```
Policy owners live once in `ccm-compass-shared/policy-owners.yaml`.

Compass turns these into GitHub's approval rules:
- Generates `.github/CODEOWNERS` by path (`ideas/`, `specs/`, `tests/`, `decisions/`, `people.yaml`), listing role holder and backup for each.
- Branch protection on `main` requires code-owner review, so no one can skip an approval, even by accident.
- For specs needing several roles, the `compass/approvals` status check confirms each required role has approved before merge.
- Regenerate CODEOWNERS whenever `people.yaml` changes, in the same proposal. Never hand-edit it.

## Onboarding a person
1. They request access through the usual bank process (and a GitHub seat, if they're a business user).
2. The curator adds them on the **People** screen in Compass (name, email, role, backup). This creates a proposal the product owner approves.
3. They install the extension and sign in with GitHub, and their projects appear.
4. A 15-minute walkthrough. First task: ask Compass a real question.

Offboarding: the curator removes them from `people.yaml` (proposal), and access is removed through the bank group. If they held a role, the proposal must name the replacement.

## For the pilot
One page per project. Agree roles, backups and who-approves-what in the onboarding workshop with everyone in the room (see `08-onboarding-existing-projects.md`). It's often the first time anyone writes down who actually decides.

## Feature: People screen (F14)
- Lists people, roles and backups. Contributors can view; only the curator can propose changes.
- Add, change or remove a person via a form, which creates one proposal updating `people.yaml` and `CODEOWNERS` together.
- Warns when a role has no backup, a required role is empty, or someone in `people.yaml` has no access to the repo.

AC
- CODEOWNERS always matches `people.yaml` (test: regenerate and diff).
- A spec cannot become Agreed without every required role approving, including when the same person holds two roles.
- Removing a role holder without naming a replacement is blocked with a plain message.
