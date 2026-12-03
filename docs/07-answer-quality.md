# Answer quality

Trust is the product. If people catch Compass making things up once, they go back to asking each other.

## Rules
1. **Cite or don't answer.** Every statement carries a label and at least one source ID or evidence file.
2. **Agreed beats everything.** If an Agreed item and evidence disagree, give the Agreed answer first and show the evidence as Mentioned only, with its date.
3. **Say when it's not there.** If nothing in the record covers the question, say so and offer to raise a question. Never fill gaps from general knowledge about the product.
4. **Proposed is not Agreed.** Items in open proposals are always labelled Proposed, with who needs to approve.
5. **Short.** Direct answer first, then sources. Two to four statements is normal.

## How retrieval works
Simple and inspectable; no vector database needed for pilot-sized projects.
1. Load the project index: frontmatter of all items plus `status.md`.
2. Ask the model to pick up to 8 relevant files by ID from the index.
3. Load those files in full and answer with the system prompt in `src/prompts/answer.md`.
4. Validate the output: every statement has a label from the allowed set and every cited ID exists. If validation fails, retry once, then fall back to "I couldn't answer this reliably. Here are the closest items: …".

## Evaluation set
`test/eval/<project>.yaml`
```yaml
- q: Is covenant data in scope for phase 1?
  expect_label: Agreed
  expect_sources: [DEC-007]
  must_not_say: ["covenant data is in scope"]
- q: When is the Pricing Agent go-live?
  expect_label: Open question
  expect_sources: [Q-004]
- q: What colour is the summary button?
  expect: not_recorded
```
Run with `npm run eval`. Report: label accuracy, source accuracy, not-recorded handling, and any hallucinated IDs (must be zero). Use the pilot projects' real questions from the first week to grow the set to about 50 per project.

## One model, and re-test when it changes
- Pin one Copilot model family for the pilot (`compass.modelFamily`), the same for everyone, so the same question gets the same kind of answer.
- Record the model ID with every answer in the answer log.
- When the model changes (pinned family updated, or a fallback used), re-run the evaluation set before relying on it. Show a quiet notice in the window if Compass is running on a fallback model.
- Treat a change of model like a release: same evaluation thresholds, results kept in `test/eval/results/`.

## Sample questions to support from day one
- What's agreed for phase 1?
- Who approved SPEC-015 and when?
- What's blocking milestone M2?
- What changed this week?
- Is this slide still right? (with evidence attached)
- What's waiting for me?
- How is AC-2 of SPEC-015 tested? What isn't covered yet?
