# CodeZero QA Suite (`frigga.code0` v2.3.4)

> **Live Interactive QA Workbench (Vercel):** https://codezero-qa-suite-web.vercel.app/  
> **Excel Test Suite:** `sheets/CodeZero_QA_Test_Suite.xlsx` (also downloadable directly from the live workbench)

A structured software quality assurance package evaluating **Frigga's CodeZero AI IDE** (`frigga.code0`, v2.3.4, build `52`, commit `9cb6095`) inside VS Code `1.149.0` on Windows 11 (`10.0.26300` x64), targeting the public repository `SATYA-916/shipgate-release-tracker`.

---

## QA Architecture & Single-Source-of-Truth Pipeline

```mermaid
flowchart LR
    D["data/testCases.json (32 Cases)"] --> G["scripts/generate-workbook.mjs"]
    D --> W["web/: React QA Telemetry Workbench"]
    G --> X["sheets/CodeZero_QA_Test_Suite.xlsx"]
    G --> C["sheets/test-cases.csv"]
    X --> P["web/public/ Downloadable .XLSX"]
    W --> V["Vercel Live Deployment"]
```

## Test Execution & Defect Triage Workflow

```mermaid
flowchart TD
    S["Install frigga.code0@2.3.4 + Audit package.json"] --> A["Static & Environment Checks: TC-001, OBS-001, OBS-002"]
    A --> L["Interactive Frigga OTP Sign-In & OpenRouter Setup"]
    L --> E["Execute TC-002 to TC-032 against ShipGate Repo"]
    E --> R{"Matches Source Truth?"}
    R -- Yes --> P["Mark Pass + Attach Screenshot"]
    R -- No --> B["Classify Defect vs UX Suggestion + Export CSV"]
```

---

## Repository Contents

| Path | Description |
| --- | --- |
| `docs/01-environment-and-setup-report.md` | Verified local VS Code + `frigga.code0@2.3.4` manifest audit (22 commands, 3 views, 10 settings) |
| `docs/02-scenario-coverage-matrix.md` | Coverage mapping of 32 test cases across 10 functional areas |
| `docs/03-bug-reports.md` | Manifest-verified platform observations (`OBS-001`, `OBS-002`) + live defect template |
| `docs/04-codezero-exploration-reflection.md` | 4 CodeZero exploration workflows with ground-truth source verification steps |
| `data/testCases.json` | Single source of truth for all 32 test cases (`TC-001` – `TC-032`) |
| `scripts/generate-workbook.mjs` | Node script using `exceljs` to build `.xlsx` + `.csv` and sync `web/public/` |
| `sheets/CodeZero_QA_Test_Suite.xlsx` | Formatted 4-tab Excel workbook (`Summary`, `Test_Cases`, `Coverage_Matrix`, `Bug_Reports`) |
| `web/` | Interactive React + Vite **QA Telemetry & Workbench** with bug logger & CSV export |

## Verification & Honesty Policy

- **Verified Locally:** Extension installation (`frigga.code0@2.3.4`), VS Code `1.149.0` compatibility, and static manifest audit (`TC-001`, `OBS-001`, `OBS-002`).
- **Pending Live Sign-In:** Test cases `TC-002` through `TC-032` require interactive Frigga OTP authentication in VS Code and are marked `Pending Live Run` rather than fabricating runtime outputs.

## Running Locally

```bash
npm run install:all
npm run generate:xlsx
npm run dev
```
