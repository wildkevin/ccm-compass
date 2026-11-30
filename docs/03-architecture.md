# Architecture

```mermaid
flowchart LR
  subgraph Laptop[Each laptop: VS Code + Copilot]
    P["@compass chat participant"]
    S[Compass sidebar]
    T[LM tools for agent mode]
    C[Local converters: docx/pptx/xlsx/pdf to md]
    M[Copilot model via vscode.lm]
  end
  subgraph GH[Internal GitHub]
    R[(Project space repo per product)]
    REG[(Registry repo: projects.yaml)]
    SH[(Shared context repo: glossary, data catalogue, policy checklists)]
    A[GitHub Actions: status.md, Teams, policy-check status]
  end
  OD[(OneDrive: originals)]
  TM[Teams channel]
  J[Jira]
  P & S & T -->|GitHub REST via VS Code auth| R
  P --> M
  C --> P
  R --> A --> TM
  P -. link only .-> OD
  P -->|stories with spec ID| J
```

## Components

| Component | Tech | Notes |
|---|---|---|
| Extension | TypeScript, VS Code API | `vscode.chat.createChatParticipant('ccm.compass', …)`, `vscode.lm.selectChatModels`, `vscode.lm.registerTool`, tree views + one webview |
| Auth | `vscode.authentication.getSession('github' or 'github-enterprise', ['repo'])` | Setting `compass.githubProvider` and `compass.githubUri` for enterprise hosts |
| Storage | One private GitHub repo per product ("project space") | Markdown + YAML frontmatter; see `docs/04-data-model.md` |
| Proposals | Branch + commit + pull request via REST, created by the extension | Users never see git terms |
| Approval | PR review by CODEOWNERS; branch protection on `main`; auto-merge | The extension never merges |
| Policy gate | Required status check from an Action reading check results in the PR | Flags block approval until cleared |
| Status | Action on push to `main` regenerates `status.md` | Extension can compute locally as fallback |
| Notifications | Action posts to a Teams incoming webhook | Titles and IDs only |
| Conversion | Bundled JS libraries (e.g. mammoth for docx, a pptx text extractor over JSZip, SheetJS for xlsx, pdf.js for pdf) | Runs offline on the laptop |
| Retrieval | Local index of the project space (keyword/BM25 over chunks + IDs), rebuilt on pull | No external vector service; small corpora |
| Model | Copilot model via `vscode.lm`; prefer a pinned model family, fall back to default | Respect user consent prompts |

## Repos

- **Project space** (one per product, from a template repo): see data model.
- **Registry** (`ccm-compass-registry`): `projects.yaml` with project id, name, repo, curator, Teams webhook secret name.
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
- Logs: the extension writes a local log channel; no telemetry by default.

## Configuration (settings)

| Setting | Default | Purpose |
|---|---|---|
| `compass.githubProvider` | `github` | `github` or `github-enterprise` |
| `compass.githubUri` | empty | Enterprise host URL |
| `compass.registryRepo` | `org/ccm-compass-registry` | Where projects are listed |
| `compass.modelFamily` | empty | Preferred Copilot model family |
| `compass.jira.baseUrl` | empty | Enables Jira story creation if set |
