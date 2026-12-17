# Scenario Coverage Matrix

This matrix maps all **32 functional, reliability, and workflow test cases** in `sheets/CodeZero_QA_Test_Suite.xlsx` (`data/testCases.json`) across CodeZero's user-facing capabilities.

| Functional Area | Test Case IDs | Count | P0 | P1 | P2 | Key Risk Covered |
| --- | --- | --- | --- | --- | --- | --- |
| Installation & Onboarding | `TC-001` – `TC-005` | 5 | 2 | 2 | 1 | Extension activation, Frigga OTP auth, OpenRouter free filter, Windows `.cmd` vs `.exe` CLI paths |
| Repository Discovery & Indexing | `TC-006` – `TC-009` | 4 | 1 | 2 | 1 | Local tree-sitter parsing, scan depth/excludes, incremental re-indexing, clean removal |
| Chat & Codebase Q&A | `TC-010` – `TC-013` | 4 | 2 | 2 | 0 | Grounded citations, uncommitted diff awareness, mid-thread provider switching, multi-repo isolation |
| Agent Team, Memory & Skills | `TC-014` – `TC-017` | 4 | 1 | 1 | 2 | Concurrent read-only specialist delegation, custom agents, `diarySweep` secret scrubbing, token budget cap |
| Code Graph | `TC-018` – `TC-020` | 3 | 1 | 1 | 1 | Module/file grouping, blast-radius dependencies, cross-repo dashed edges |
| Functions Trace | `TC-021` – `TC-022` | 2 | 1 | 1 | 0 | End-to-end HTTP route tracing, graceful handling of non-HTTP repositories |
| Git Tree & Inline Blame | `TC-023` – `TC-025` | 3 | 1 | 2 | 0 | Commit graph accuracy, stash create/apply/drop, inline blame toggle |
| Plans, Tasks & Execution Modes | `TC-026` – `TC-028` | 3 | 2 | 1 | 0 | `Planned` read-only guard, `Coffee` mode commit/push restrictions, `Normal` diff confirmation |
| Error Handling & Reliability | `TC-029` – `TC-031` | 3 | 1 | 2 | 0 | Invalid OpenRouter key recovery, corrupted/non-Git folder handling, update check policies |
| Session Usage & Telemetry | `TC-032` | 1 | 0 | 0 | 1 | Accurate token, prompt, tool-call, and window metrics |
| **Total** | **`TC-001` – `TC-032`** | **32** | **12** | **14** | **6** | |
