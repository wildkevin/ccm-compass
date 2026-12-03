# Integrations in the bank environment

## What we know about the bank laptop

| Question | Answer |
|---|---|
| MCP servers | **Disabled.** Compass must not depend on MCP. |
| Personal access tokens (PATs) for Jira and Confluence | **Allowed** |
| Jira REST API, including creating issues | **Allowed** |
| VS Code built-in browser, and Copilot using it | **Enabled** |
| Extension-contributed tools in Copilot agent mode | **Enabled** |
| HTTP calls from our code through the bank proxy | **To test on day one** (see below) |
| Teams | **Only through Power Automate.** Which trigger works best is still to explore (see below). |

Compass's own tools (`vscode.lm.registerTool`) belong to the extension and aren't MCP, so agent mode can use them.

## One adapter layer, several routes

Every outside system goes through `src/adapters/` in the core. Each adapter tries its routes in order and reports which one it used.

| Route | Used for | How |
|---|---|---|
| 1. HTTP from the extension (main) | Reading Jira issues and Confluence pages; creating Jira stories after a Ready check | Jira/Confluence REST with the user's PAT, kept in VS Code `SecretStorage`. Uses VS Code's proxy and certificate settings. |
| 2. CLI script | Bulk onboarding, developers, Copilot agent mode via the terminal | `node tools/compass-cli.mjs …`: the same adapter code with a command-line wrapper. Prints markdown or JSON. |
| 3. Built-in browser hand-off | Pages REST can't reach (SSO-only pages, other intranet or web links) | Compass opens the link in VS Code's built-in browser. The person, or Copilot with its browser tools, reads the page, and the text comes back through `compass_add_evidence` or a paste box. The user sees and confirms the text before it's saved. |
| 4. File export (always works) | Anything else | Confluence Word/HTML export, Jira CSV export, saved web page, dropped in like any evidence. |

### Jira
- **Read:** issue by key and JQL search (linked stories, onboarding). `GET /rest/api/2/issue/{key}`, `GET /rest/api/2/search?jql=…`.
- **Write:** only after a passed Ready check (F9). `POST /rest/api/2/issue`, one per drafted story, each with the spec ID and a link back. Write the returned keys into the spec's `jira:` list with a small proposal.
- **Fallback:** a prefilled create-issue link per story, or a CSV for Jira's importer.

### Confluence
- **Read only.** Page by URL or ID: `GET /rest/api/content/{id}?expand=body.storage,version`. Convert to markdown; keep the page URL and version in the evidence frontmatter.
- Page trees for onboarding through the CLI.

### Other web links
The extension doesn't fetch arbitrary URLs itself. It uses the browser hand-off or a saved file, so the limit is whatever a person may open.

### Tokens
- `Compass: Connect Jira` / `Compass: Connect Confluence` asks for a PAT once and keeps it in `SecretStorage`. Never in settings, the record or logs.
- The CLI reads `COMPASS_JIRA_TOKEN` / `COMPASS_CONFLUENCE_TOKEN` from the environment or prompts. It never stores them.
- A rejected token gets a plain message ("Jira didn't accept your token. Create a new one in Jira under Profile → Personal Access Tokens, then run Compass: Connect Jira.") and falls back to the next route.

### CLI commands
```
node tools/compass-cli.mjs jira whoami
node tools/compass-cli.mjs jira get FAA-123 [--json]
node tools/compass-cli.mjs jira search "project = FAA AND updated >= -30d" --out evidence-import/
node tools/compass-cli.mjs jira create --spec SPEC-015 [--dry-run | --csv stories.csv]
node tools/compass-cli.mjs confluence page <url> [--out file.md]
node tools/compass-cli.mjs confluence tree <url> --out evidence-import/
```
The CLI never approves anything and never writes to the project space directly. Its output becomes evidence or a proposal through Compass.

## The proxy test (day one)

In the bank, laptops don't connect to Jira or the internet directly. Traffic goes through a proxy that checks it. It often signs in silently with the Windows login, and it re-seals secure (HTTPS) traffic with the bank's own certificate. Browsers and VS Code are set up for this, which is why Copilot works. Our own calls may not be. Typical failures:
- can't find the proxy, or can't do the silent Windows sign-in (HTTP 407)
- rejects the bank certificate: `unable to get local issuer certificate` or `self-signed certificate in certificate chain`

The test takes about ten minutes. Call Jira's `GET /rest/api/2/myself` with a PAT:
1. From inside a minimal extension (expected to work: the extension host inherits VS Code's proxy and certificate settings, and internal Jira is often on the proxy bypass list anyway).
2. From the terminal with `node tools/compass-cli.mjs jira whoami` (the likelier failure).

If the terminal call fails, set `NODE_EXTRA_CA_CERTS` to the bank's root certificate file and `HTTPS_PROXY` to the proxy address, and try again. Don't turn off certificate checks. Write down what worked in the shared repo's setup note.

## Teams through Power Automate

Compass never talks to Teams directly. Something produces an **event**, and a Power Automate flow turns it into a Teams message. Cards only link back into Compass ("Open in Compass"). They never approve anything: approvals stay in one place with one audit trail.

### Trigger options to explore during development
| Option | How it works | Good | Watch out |
|---|---|---|---|
| A. OneDrive or SharePoint file | Compass writes `<eventId>.json` to a synced folder (`compass.teams.dropFolder`); the flow fires on new files | No network code in Compass; standard M365 connectors | A minute or two of delay; needs the sender's laptop online and syncing |
| B. SharePoint list item | Compass adds a row to a "Compass events" list; the flow fires on new items | No sync delay; the list is a log you can filter and audit; a unique-ID column stops duplicates | Compass needs a Microsoft sign-in (Graph) to write to the list. Check that the bank allows it. |
| C. Shared mailbox fed by GitHub emails | GitHub's own review-requested and merged emails go to a shared mailbox; the flow reads new emails and posts | Fires from the server side, so it works when no laptop is open; nothing to build in Compass for approvals and Agreed | Parse email subjects (spec ID in the proposal title); needs a GitHub account whose notifications go to that mailbox |
| D. Scheduled flow plus a status file | Compass keeps `status.json` in OneDrive; a recurring flow posts the digest and overdue questions | Digest goes out on time whoever's online | Only as fresh as the last time someone opened Compass |
| E. Teams Workflows webhook | Compass posts the event straight to the flow's URL (in `SecretStorage`) | Fastest | URL must be reachable and allowed by data policy |
| F. Power Automate GitHub connector | Flow watches the repo directly | Cleanest, if available | Usually public github.com only, not an internal GitHub; often blocked by data policy |

**Likely mix:** C for approval-needed and Agreed (server side), D for the digest and overdue questions, and A or B for events that start in Compass (question raised). Build the event format once and test the transports side by side.

### Who sends events (options A, B, E)
| Event | Sent when | By |
|---|---|---|
| `approval_needed` | A proposal is submitted | The submitter's Compass (or option C) |
| `agreed` | A proposal is approved | The approver's Compass (or option C) |
| `question_raised` | A question is raised | The asker's Compass |
| `question_overdue` | An open question passes its target date | The first pilot member's Compass to open that day (or option D) |
| `spec_changed` | A change to an Agreed spec is approved (F16) | The approver's Compass, sent to the BA, developers and QA |
| `meeting_followup` | A recurring meeting has happened (F17) | The note-taker's Compass, as a nudge to record decisions |
| `digest` | Friday, or "Send weekly digest" | The curator's Compass (or option D) |

Event IDs are deterministic (for example `question_overdue-FAA-Q-011-2026-12-03`), so duplicates from two laptops are skipped by Compass and ignored by the flow.

### Event format
```json
{
  "id": "approval_needed-FAA-SPEC-015-3",
  "type": "approval_needed",
  "project": "FAA",
  "itemId": "SPEC-015",
  "title": "Show the ratios behind the credit summary",
  "actor": "Priya",
  "recipients": ["grace@example.com"],
  "reason": "You're the business owner for FAA scope",
  "link": "vscode://ccm.compass/open?project=faa&id=SPEC-015",
  "at": "2026-12-03T10:15:00+08:00"
}
```
- Titles and IDs only. Never spec text, evidence or anything sensitive.
- `recipients` and `reason` come from the project's people and decision rights (`docs/12-roles-and-access.md`).
- `link` opens the item in the Compass window through the extension's URI handler (`vscode.window.registerUriHandler`).

### The flow
1. Trigger (per the option chosen), then Parse JSON with `ccm-compass-shared/power-automate/event.schema.json`.
2. Switch on `type`. `approval_needed` and `question_overdue` go as adaptive cards in a 1:1 chat with each recipient (Flow bot). `agreed`, `question_raised` and `digest` go to the project channel.
3. Mark as processed (move the file or set a status column), and keep 30 days.

Card templates go in `ccm-compass-shared/power-automate/cards/`, matching `images/s7-teams.png`.

### Ownership
- Build the flow in the team's Power Platform environment with two co-owners (curator plus one IT colleague), ideally under a team service account, so it survives people moving on.
- Export it as a solution package into `ccm-compass-shared/power-automate/`, with a one-page setup note (connections, folder or list, channel IDs).
- Confirm with the Power Platform admin that the data policy allows the connectors you pick.

## Settings
| Setting | Default | Purpose |
|---|---|---|
| `compass.jira.baseUrl` | empty | Enables Jira reads and writes |
| `compass.jira.allowCreate` | `true` | Create stories via REST after a Ready check. Set to `false` to use links or CSV. |
| `compass.confluence.baseUrl` | empty | Enables Confluence page reads |
| `compass.teams.transport` | `onedrive` | `onedrive`, `sharepoint-list`, `webhook` or `off`. Option C needs no setting. |
| `compass.teams.dropFolder` | empty | Local path of the synced drop folder (option A) |

## Open checks for week 0
1. Proxy test from the extension and the terminal (above).
2. Power Automate: which trigger options the data policy allows; try A, C and D first.
3. GitHub seats for business users (see `docs/12-roles-and-access.md`).
