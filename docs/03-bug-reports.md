# Bug Reports & Technical Observations — CodeZero (`frigga.code0@2.3.4`)

> **Honesty & Evidence Policy:** Only defects or observations directly confirmed from installed extension artifacts (`package.json`, VS Code CLI output) are marked **Verified**. Runtime UI/LLM defects require interactive Frigga sign-in in VS Code and are tracked below as ready-to-execute verification targets rather than fabricated failures.

---

## Verified Observations & Compatibility Risks

### OBS-001: Windows npm-installed Claude Code / Copilot `.cmd` Wrappers Cannot Be Spawned Directly
- **Classification:** Platform Compatibility / Onboarding Friction (P1, Medium)
- **Environment:** Windows 11 Home Single Language (`10.0.26300` x64), VS Code `1.149.0`, `frigga.code0@2.3.4`
- **Source Evidence:** `frigga.code0-2.3.4/package.json` (`code0.providerPaths.properties.claude` and `copilot`, lines 295–306)
- **Details:** On Windows, global `npm install -g` creates `.cmd` shims on `PATH`. CodeZero's manifest notes that neither the Claude SDK nor the Copilot SDK can spawn `claude.cmd` or `copilot.cmd` and instead requires native `.exe` or `npm-loader.js` paths via `code0.providerPaths`.
- **Expected UX:** When auto-detection encounters a `.cmd` shim on Windows `PATH`, CodeZero should resolve the underlying native binary automatically or display a direct one-click quick-fix in the Chat provider dropdown.
- **Live Repro Status:** Needs live runtime test on Windows with `claude` / `copilot` installed via npm (`TC-005`).

### OBS-002: Marketplace Q&A Tab Disabled (`qna: false`)
- **Classification:** Usability / Documentation Discoverability (P3, Low)
- **Environment:** VS Code Marketplace listing & `frigga.code0-2.3.4/package.json` line 20
- **Details:** `qna` is explicitly set to `false` in the extension manifest, removing the Marketplace Q&A tab. Users encountering onboarding issues must navigate to GitHub Issues or email `hello@frigga.cloud`.

---

## Live Defect Report Template (For Interactive VS Code Testing)

Use the structure below for each confirmed runtime defect discovered while executing `TC-002` through `TC-032`:

```markdown
### BUG-XXX: <Concise Defect Title>
- **Severity:** Critical | High | Medium | Low
- **Priority:** P0 | P1 | P2 | P3
- **Type:** Defect | Usability Improvement | Feature Request
- **Test Case:** TC-XXX
- **Environment:** Windows 11 (10.0.26300), VS Code 1.149.0, frigga.code0@2.3.4, Target Repo: <repo>
- **Steps to Reproduce:**
  1. ...
  2. ...
- **Expected Result:** ...
- **Actual Result:** ...
- **Evidence:** Screenshot / Output Channel (`View -> Output -> CodeZero`) snippet
```
