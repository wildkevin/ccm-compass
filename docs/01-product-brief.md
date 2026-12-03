# Product brief

## One line
CCM Compass gives business, transformation and IT one place to raise ideas, agree requirements and see where things stand, in its own window inside VS Code, using the Copilot everyone already has. No new app to install or approve.

## The problem
Requirements for the CCM AI products live in decks, Confluence, Jira, Teams chats, OneDrive, email and people's memories. As a result:
- the same questions get asked again and again
- finding out status means tracking someone down
- decisions made in calls aren't written down, and get re-argued later
- developers find gaps after build starts; policy concerns (model risk, data, compliance) surface late

## The idea
Talk anywhere. Agree in one place. Compass records what's agreed, helps write it, and answers from it with sources.

**The rule:** if it isn't marked Agreed, it isn't agreed.

## Labels (exact wording, everywhere)
| Label | Meaning |
|---|---|
| Agreed | Approved by the right owner and recorded. Safe to build on. |
| Proposed | Written down, waiting for review. Not safe to build on. |
| Mentioned only | Appears in evidence (deck, note, chat) but was never agreed. |
| Open question | Nobody knows yet. Has an owner and a target date. |

## The flow
1. **Idea.** Anyone describes a problem in plain words. Compass asks analyst-style questions and drafts a one-page idea (problem, outcome, who/what is affected, constraints, open questions). The product owner accepts or declines.
2. **Spec.** Compass drafts the spec from the accepted idea and runs the policy checklists (model risk, data, compliance, security). Flags go to the named policy owner. The product owner reviews rather than writes; business confirms acceptance criteria; QA confirms they're testable and drafts test scenarios; the tech lead advises on higher-risk items.
3. **Agreed.** The product owner approves. The status page and Teams update automatically.
4. **Ready for Jira.** Compass runs a Ready check, including agreed test scenarios; the BA creates Jira stories and test issues linked to the spec ID.

Feedback loop: findings from reviewing agent output come back in as new Ideas.

## Users and roles
| Role | Who | What they do in Compass |
|---|---|---|
| Originator | Business (and anyone) | Raise ideas and questions, add documents, confirm acceptance criteria |
| Product owner / curator | Transformation lead per product | Accept ideas, approve specs, keep the record tidy, weekly review |
| Business analyst | IT | Ready check, Jira stories linked to specs |
| QA | IT (professional testers) | Testability review from the spec stage, test scenarios, test issues linked to specs |
| Tech lead | IT | Feasibility, non-functional requirements, consulted on higher-risk specs |
| Developer | IT | Ask Compass first, raise questions |
| Policy owner | Model risk, data (CDO), compliance, information security | Own checklists, clear flags |
| Maintainer | GenAI team | Extension, templates, workflows, answer-quality tests |

Personas used in examples (illustrative): Grace (Business), Priya (Transformation, product owner), Kasia (BA), Wei (developer), Arjun (tech lead).

## Where things live
| What | Home |
|---|---|
| Agreed ideas, specs, decisions | Project space (private GitHub repo per product), `main` branch |
| Proposals and open questions | Project space (proposals are pull requests, questions are files) |
| Text copies of evidence | Project space `evidence/`, each linking to its original |
| Sensitive and original files | Shared OneDrive project folder |
| Delivery work | Jira, each story linking back to its spec ID |
| Nudges and digest | Teams channel (not the record) |

## Pilots
FAA (Financial Analysis Agents) first, then the Pricing Agent. Four-week pilot, then roll out, change or stop.

## Non-goals
- Replacing Jira, Confluence, OneDrive or Teams
- Approving anything automatically
- Reading private chats or email
- Storing sensitive original files
- Production-grade availability (it's a laptop tool backed by GitHub)
