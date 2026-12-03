# Onboarding existing projects

FAA and Pricing Agent already have months of decks, notes, Confluence pages and Jira history. Onboarding turns that into a starting record without pretending any of it is agreed.

## Steps
1. **Bring in what exists.** The curator points Compass at OneDrive folders, Confluence pages and a Jira project (read over REST or with `tools/compass-cli.mjs`; exports work too). Compass converts each file to an evidence note (`pre_compass: true`, link to original). Originals stay where they are.
2. **Draft the starting record.** Compass proposes decisions, specs and open questions it can see in the evidence, all labelled Proposed, each citing the evidence location (file and slide/page).
3. **Conflict list.** Compass lists places where evidence disagrees (dates, scope, owners), newest first. Each conflict becomes an open question unless the workshop settles it.
4. **Agree who decides.** Before the content, agree roles, backups and who approves what (`12-roles-and-access.md`), and add everyone in the People screen.
5. **Agree together.** A 60–90 minute workshop with business, transformation and IT walks through the draft. What the room agrees is approved in Compass on the spot and becomes Agreed. The rest stays Proposed or becomes an open question with an owner.
6. **Switch on the rule.** From that day: "If it isn't marked Agreed, it isn't agreed."

## Commands
- `Compass: Import evidence…` – pick files or a folder; shows a progress list and skips unsupported files with a reason.
- `Compass: Draft starting record` – creates one proposal named "Starting record" for the curator.
- `Compass: Show conflicts` – opens the conflict list as a markdown preview with "Raise as question" actions.

## Supported inputs (pilot)
`.pptx`, `.docx`, `.xlsx` (first 200 rows per sheet), `.pdf` (text layer), `.md`, `.html`, Confluence HTML export, Jira CSV export. Images and scanned PDFs are linked but not read.

## Guardrails
- Never mark anything Agreed during import.
- Don't copy restricted or customer data into evidence notes. If a file is labelled restricted or contains customer identifiers, keep only the link and title, and tell the curator.
- Keep evidence notes small: summarise tables over 50 rows instead of copying them.
