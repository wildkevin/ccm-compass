# Docs for building CCM Compass

Start with [`../AGENTS.md`](../AGENTS.md), then read in this order:

| Doc | Read it for |
|---|---|
| [01 Product brief](01-product-brief.md) | Why this exists, who uses it, what good looks like |
| [02 Functional spec](02-functional-spec.md) | Features F1–F12 with acceptance criteria |
| [03 Architecture](03-architecture.md) | Components, repos, flows, security, settings |
| [04 Data model](04-data-model.md) | Project space layout, IDs, frontmatter, labels |
| [05 UX and copy](05-ux-and-copy.md) | Wireframes, tokens, voice, answer format |
| [06 Policy checks](06-policy-checks.md) | Checklist format and how checks run |
| [07 Answer quality](07-answer-quality.md) | Cite-or-don't-answer, retrieval, eval set |
| [08 Onboarding existing projects](08-onboarding-existing-projects.md) | Importing FAA and Pricing Agent history |
| [09 Build order](09-build-order.md) | Slices and definition of done |
| [10 Pilot measures](10-pilot-measures.md) | Baseline, success and stop criteria, who checks, and the exports the extension provides |
| [11 Integrations](11-integrations.md) | Jira, Confluence and web without MCP; Teams through Power Automate; the proxy test |
| [12 Roles and access](12-roles-and-access.md) | Access, roles, who approves what, onboarding people |
| [13 Quality and testing](13-quality-and-testing.md) | Shift-left QA: testability review, test scenarios, traceability |
| [Glossary](glossary.md) | Terms |

Supporting material:
- `images/` – wireframes: `s8-home.png` is the main Compass window; `s1`–`s7` show individual flows (some through the Copilot Chat entry). `wireframes.html` has the source for inspecting layout and copy.
- `templates/` – starting files for ideas, specs, decisions, questions, evidence, policy checklists and `people.yaml`.
- The `gh-pages` branch – the overview page and explainer video shown to stakeholders. Treat them as the intended experience.

People and project details in examples (Grace, Priya, Kasia, Wei, Arjun) are illustrative.
