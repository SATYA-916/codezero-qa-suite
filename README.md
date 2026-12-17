# CodeZero QA Suite (`frigga.code0` v2.3.4)

- **Live Interactive QA Workbench (Vercel):** https://codezero-qa-suite-web.vercel.app/
- **Downloadable Excel Test Suite:** Available directly from the live workbench (`CodeZero_QA_Test_Suite.xlsx`) or in `sheets/CodeZero_QA_Test_Suite.xlsx`

A structured software quality assurance package evaluating **Frigga's CodeZero AI IDE** (`frigga.code0`, v2.3.4, build 52) inside VS Code (`1.149.0`) on Windows 11 (`10.0.26300` x64), paired with an interactive React **QA Workbench** UI and an automated Excel (`.xlsx`) + CSV test suite generator.

## Repository Contents

| Path | Description |
| --- | --- |
| `docs/01-environment-and-setup-report.md` | Verified local VS Code + `frigga.code0@2.3.4` manifest audit and onboarding checklist |
| `docs/02-scenario-coverage-matrix.md` | Coverage mapping of 32 test cases across 10 functional modules |
| `docs/03-bug-reports.md` | Manifest-verified platform observations (`OBS-001`, `OBS-002`) + live defect template |
| `docs/04-codezero-exploration-reflection.md` | 4 CodeZero exploration workflows with ground-truth source verification steps |
| `data/testCases.json` | Single source of truth for all 32 test cases (`TC-001` – `TC-032`) |
| `scripts/generate-workbook.mjs` | Node script using `exceljs` to build the multi-sheet `.xlsx` and `.csv` exports |
| `sheets/CodeZero_QA_Test_Suite.xlsx` | Formatted Excel workbook (`Summary`, `Test_Cases`, `Coverage_Matrix`, `Bug_Reports`) |
| `sheets/test-cases.csv` | Plain CSV export for quick diffing |
| `web/` | Interactive React + Vite **QA Workbench** for filtering cases, recording live runs, and exporting CSV |

## Verification & Honesty Note

- **Verified Locally:** Extension installation (`frigga.code0@2.3.4`), VS Code `1.149.0` compatibility, and static audit of all 22 registered commands, 3 views, 5 tool tabs, and 10 `code0.*` settings (`TC-001`, `OBS-001`, `OBS-002`).
- **Pending Interactive Sign-In:** Test cases `TC-002` through `TC-032` require interactive Frigga OTP/OAuth authentication and an active OpenRouter or CLI provider in VS Code, and are clearly marked `Pending Live Run` so no runtime results are fabricated.

## Running the Workbook Generator & QA Workbench UI

```bash
npm run install:all
npm run generate:xlsx
npm run dev
```

Open `http://localhost:5174` to browse the 32 test cases, update execution status during live VS Code runs, and export updated CSV results.
