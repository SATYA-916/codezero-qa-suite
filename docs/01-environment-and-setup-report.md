# Environment & Setup Report — CodeZero (`frigga.code0`)

## 1. Local Test Environment (Verified)

| Property | Observed Value |
| --- | --- |
| **Operating System** | Windows 11 Home Single Language (`10.0.26300`, `x64`) |
| **VS Code Version** | `1.149.0` (`fd90a6deb021003d28f232fd2199a70348aa3d28`) |
| **Extension Identifier** | `frigga.code0` (CodeZero AI IDE) |
| **Installed Version** | `2.3.4` (Build `52`, commit `9cb6095ab30b5277419255a7867a5611bd610d8f`) |
| **Built At** | `2026-12-16T07:46:05.527Z` |
| **Install Path** | `%USERPROFILE%\.vscode\extensions\frigga.code0-2.3.4` |
| **Primary Public Repo Under Test** | `https://github.com/SATYA-916/shipgate-release-tracker` |
| **Secondary Multi-Module Reference** | `https://github.com/expressjs/express` |

## 2. Manifest & Architecture Audit (`package.json`)

- **Activation Event:** `onStartupFinished`
- **Activity Bar Container:** `codezero` (`CodeZero`)
- **Registered Views:**
  - `codezero.files` (**Files** — repository list with inline Re-index and Remove actions)
  - `codezero.settings` (**Settings** — webview, collapsed by default)
  - `codezero.sessionUsage` (**Session Usage** — webview, collapsed by default)
- **Registered Tool Panels (5):** `Git Tree` (`codezero.tool.graph`), `Chat` (`codezero.tool.chat`), `Functions` (`codezero.tool.tracing`), `Tasks` (`codezero.tool.tasks`), `Graph` (`codezero.tool.codegraph`).
- **Registered Commands:** 22 commands spanning Sign In/Out, OpenRouter connection/status, Repository add/share/remove/reindex/status, Inline Blame toggle, Graph views, and Updates.
- **Core Runtime Dependencies:** `web-tree-sitter`, `@vscode/tree-sitter-wasm`, `sql.js`, `@modelcontextprotocol/sdk`, `@anthropic-ai/claude-agent-sdk`, `@microsoft/copilot-sdk`, `zod`, `js-yaml`.

## 3. Onboarding & Authentication Checklist

| Step | Check | Current Status |
| --- | --- | --- |
| 1 | Install `frigga.code0@2.3.4` via `code --install-extension frigga.code0` | **Pass** — verified installed and listed by `code --list-extensions --show-versions` |
| 2 | Inspect extension manifest, command registrations, and Windows provider settings | **Pass** — verified `package.json` (367 lines) |
| 3 | Sign into Frigga account (`CodeZero: Sign In` + OTP verification + org selection) | **Pending Live Run** — requires interactive Frigga email OTP / OAuth sign-in in VS Code |
| 4 | Connect free OpenRouter account (`CodeZero: Connect OpenRouter`) | **Pending Live Run** — requires interactive key/OAuth setup |
| 5 | Index public GitHub repository (`Code Zero: Add a Repository to Your Team's Graph`) | **Pending Live Run** — depends on Step 3 |
