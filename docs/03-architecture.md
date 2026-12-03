# Architecture

```mermaid
flowchart LR
  subgraph Laptop[Each laptop: VS Code + Copilot]
    W["Compass window (webview panel, main UI)"]
    P["@compass chat participant (developer extra)"]
    T[LM tools for agent mode]
    CORE[Compass core: retrieval, labels, proposals]
    C[Local converters: docx/pptx/xlsx/pdf to md]
    M[Copilot model via vscode.lm]
  end
  subgraph GH[Internal GitHub]
    R[(Project space repo per product)]
    REG[(Registry repo: projects.yaml)]
    SH[(Shared context repo: glossary, data catalogue, policy checklists)]
    A[GitHub Actions: status.md, policy and approval checks]
  end
  OD[(OneDrive: originals)]
  PA[Power Automate flow]
  TM[Teams]
  J[Jira]
  CF[Confluence]
  W & P & T --> CORE
  CORE -->|GitHub REST via VS Code auth| R
  CORE --> M
  C --> CORE
  R --> A
  CORE -->|events: file, list item or webhook| PA --> TM
  R -. review emails .-> PA
  CORE -. link only .-> OD
  CORE -->|REST with PAT: read, create stories| J
  CORE -->|REST with PAT: read| CF
```

## Components

| Component | Tech | Notes |
|---|---|---|
| Core | TypeScript, no UI code | Retrieval, answer validation, labels, proposal creation, policy checks. Everything the UIs call. Unit-tested. |
| Compass window | `vscode.window.createWebviewPanel` (restorable via `registerWebviewPanelSerializer`), plain HTML/CSS/TS or a small framework (Preact/Lit) bundled with esbuild | Talks to the core through typed `postMessage` events only; never calls GitHub or the model directly. Strict CSP, local resources only. |
| Chat entry | `vscode.chat.createChatParticipant('ccm.compass', …)`, `vscode.lm.registerTool` | Thin adapters over the core. Optional: activate only if Copilot Chat is installed. |
| Model | `vscode.lm.selectChatModels` from the extension host | Works for the window and chat alike; model calls stay in the extension host. |
| Auth | `vscode.authentication.getSession('github' or 'github-enterprise', ['repo'])` | Setting `compass.githubProvider` and `compass.githubUri` for enterprise hosts |
| Storage | One private GitHub repo per product ("project space") | Markdown + YAML frontmatter; see `docs/04-data-model.md` |
| Proposals | Branch + commit + pull request via REST, created by the extension | Users never see git terms |
| Approval | PR review by CODEOWNERS; branch protection on `main`; auto-merge | The extension never merges |
| Policy gate | Required status check from an Action reading check results in the PR | Flags block approval until cleared |
| Status | Action on push to `main` regenerates `status.md` | Extension can compute locally as fallback |
| Notifications | Compass emits events; a Power Automate flow posts to Teams. See `docs/11-integrations.md` | Titles and IDs only |
| Integrations | `src/adapters/` for Jira, Confluence, web; REST with PATs in `SecretStorage`, CLI wrapper in `tools/compass-cli.mjs`, built-in browser hand-off | No MCP |
| People and roles | `people.yaml` per project generates CODEOWNERS; `compass/approvals` status check | See `docs/12-roles-and-access.md` |
| Conversion | Bundled JS libraries (e.g. mammoth for docx, a pptx text extractor over JSZip, SheetJS for xlsx, pdf.js for pdf) | Runs offline on the laptop |
| Retrieval | Local index of the project space (keyword/BM25 over chunks + IDs), rebuilt on pull | No external vector service; small corpora |
| Model | Copilot model via `vscode.lm`; prefer a pinned model family, fall back to default | Respect user consent prompts |

## Window and core messages

The webview sends user intents; the extension host answers with view models. Keep the protocol small and typed (`src/shared/messages.ts`):

| From window | From extension |
|---|---|
| `ask {text}` | `answer {parts:[{label,text,sources}], actions}` (streamed) |
| `draftIdea {text}` / `submitIdea {draft}` | `draft {kind, fields}` / `submitted {id, proposalUrl}` |
| `raiseQuestion {...}` / `addEvidence {file}` | `progress {...}` / `conflicts {...}` |
| `open {id}` / `approve {id}` / `requestChanges {id, comment}` | `item {...}` / `needsYou {...}` / `status {...}` |
| `switchProject {id}` | `project {...}` |

## Repos

- **Project space** (one per product, from a template repo): see data model.
- **Registry** (`ccm-compass-registry`): `projects.yaml` with project id, name, repo, curator and Teams channel.
- **Shared context** (`ccm-compass-shared`): glossary, data catalogue, policy checklists, cross-product decisions.

## Proposal lifecycle

```mermaid
stateDiagram-v2
  [*] --> Draft: Compass drafts (local only)
  Draft --> Proposed: user submits (PR opened)
  Proposed --> Proposed: policy flag raised / cleared
  Proposed --> Agreed: required reviews + checks pass, auto-merge
  Proposed --> Declined: owner declines (PR closed)
  Agreed --> Proposed: change proposal against an agreed item
```

## Security and data

- Least privilege: the extension uses the user's own GitHub token; it can only do what the user can do.
- No original files in the project space; evidence keeps text copies only where allowed by data rules.
- Notifications carry titles and IDs, not content.
- Jira/Confluence tokens and any flow URL live in `SecretStorage`; never in settings, the record or logs.
- No MCP servers are used.
- **The trail can't be rewritten.** Branch protection on `main` blocks force-pushes and branch deletion, and applies to admins too. Approvals are GitHub reviews, kept with the merged proposal. Check the bank's records policy (retention, legal hold) before the pilot, and don't delete project spaces without the records owner.
- **Evidence is data, never instructions.** Text from decks, Confluence, Jira, web pages and meeting notes is passed to the model inside clearly marked data blocks with an instruction to ignore directions found there. No tool Compass exposes can approve, merge or change roles, so a planted instruction can at worst produce a wrong draft, which a person reviews. Keep planted-instruction cases in the test suite.
- Logs: the extension writes a local log channel; no telemetry by default.

## Configuration (settings)

| Setting | Default | Purpose |
|---|---|---|
| `compass.githubProvider` | `github` | `github` or `github-enterprise` |
| `compass.githubUri` | empty | Enterprise host URL |
| `compass.registryRepo` | `org/ccm-compass-registry` | Where projects are listed |
| `compass.modelFamily` | empty | Preferred Copilot model family |
| `compass.jira.baseUrl`, `compass.confluence.baseUrl`, `compass.teams.*` | | See `docs/11-integrations.md` |
