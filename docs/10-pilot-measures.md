# Pilot measures: how we'll know it worked

The four-week pilot on FAA and the Pricing Agent is judged against a baseline taken the week before it starts. Results are collected by people outside the pilot team. The targets are **Proposed** and open for stakeholder comment; update this file once they're agreed.

## Measures

| What we measure | Baseline (week 0) | The pilot is working if | Who checks | Data source |
|---|---|---|---|---|
| Repeat questions ("is this in scope?", "who signed this off?") | Count from the projects' Teams channels over the previous 4 weeks | Down by at least half on both projects | Delivery analyst outside the pilot team | Teams channel export, counted by hand against a short keyword list |
| Time from idea to agreed spec | Median from recent Confluence/Jira history | Shorter than baseline, with fewer review rounds | Delivery analyst outside the pilot team | Compass stats export (see below) vs. Jira history |
| Rework from misunderstood requirements | Reopened stories and late change requests, previous 4 weeks | Fewer than baseline | QA and test leads | Jira |
| Wrong answers | n/a | Zero answers citing a source that doesn't exist; at least 90% graded right | Curators and BAs, blind grading of a random sample of 30 answers per project | Answer log (see below) |
| Continued use | n/a | Most of the pilot group, business included, still active in week 4 without reminders | Shared with everyone | Compass stats export |

Also tracked (see `13-quality-and-testing.md`): share of specs passing the testability review first time, and defects traced to unclear or changed requirements.

## Stop or rethink if
- Business users have stopped opening Compass by week 3.
- It cites a source that doesn't exist and the cause can't be fixed.
- It adds work instead of replacing it (for example, decks still have to be updated as well).

## Who else gets a say
- One sceptic each from business, transformation and IT, involved from day one.
- Model risk and internal audit: would a Compass record stand as evidence of what was approved?
- Teams outside the pilot: unprompted requests to use it are the strongest signal.

## What the extension must provide (F13)
Keep it small and local. No telemetry service.

- **Answer log.** Each answer is appended to a local JSONL file in the extension's global storage: timestamp, project, question, labels, cited IDs, and whether validation passed. Nothing leaves the laptop unless the user exports it. `Compass: Export answer sample` picks N random answers, removes the user's name, and writes a grading sheet (CSV) with columns: question, answer, sources, grader verdict (right / partly right / wrong / invented source), notes.
- **Stats export.** `Compass: Export pilot stats` reads the project space and GitHub (no local tracking needed) and writes a markdown table: ideas raised, specs agreed, median days from idea to agreed spec, review rounds per proposal, questions raised and answered, questions past target, distinct people who proposed, approved or answered something per week.
- **Usage count.** A local counter of days each user opened the Compass window, included in the stats export only when that user runs it. No per-user tracking across laptops.

AC
- Exports work offline from local data plus GitHub; no new server.
- No sensitive content beyond titles and IDs in the stats export; the answer sample includes answer text and must be shared only with the graders.
- The invented-source count comes from validation against the record, not from the model's own judgement.
