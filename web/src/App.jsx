import { useEffect, useMemo, useState } from 'react';
import { Download, FileSpreadsheet, RotateCcw } from 'lucide-react';
import baseTestCases from '../../data/testCases.json';

const STORAGE_KEY = 'codezero_qa_suite_v1';

const OBSERVATIONS = [
  {
    id: 'OBS-001',
    severity: 'Medium',
    priority: 'P1',
    status: 'Needs Live Repro',
    title: 'Windows npm-installed Claude Code / Copilot .cmd wrappers incompatible with SDK launch',
    detail:
      'In frigga.code0-2.3.4/package.json (lines 295-306), code0.providerPaths warns that claude.cmd and copilot.cmd cannot be started by their respective SDKs on Windows and require manual native .exe or npm-loader.js paths.',
  },
  {
    id: 'OBS-002',
    severity: 'Low',
    priority: 'P3',
    status: 'Verified in Manifest',
    title: 'Marketplace Q&A tab disabled (qna: false)',
    detail:
      'Extension manifest sets qna: false (line 20). Users troubleshooting setup must jump to GitHub Issues or email hello@frigga.cloud.',
  },
];

const ENV_FACTS = [
  ['Operating System', 'Windows 11 Home Single Language (10.0.26300, x64)'],
  ['VS Code Version', '1.149.0 (fd90a6deb021003d28f232fd2199a70348aa3d28)'],
  ['Extension Under Test', 'CodeZero AI IDE (frigga.code0) v2.3.4 — Build 52'],
  ['Extension Commit', '9cb6095ab30b5277419255a7867a5611bd610d8f (built 2026-12-16)'],
  ['Primary Target Repo', 'https://github.com/SATYA-916/shipgate-release-tracker'],
  ['Manifest Surface Audited', '22 commands, 3 sidebar views, 5 tool panels, 10 code0.* settings'],
];

const EXPLORATIONS = [
  {
    title: '1. Virtual Field & Schema Grounding (Chat)',
    prompt: 'Explain how readinessScore is computed for a release, whether it is stored in MongoDB, and which endpoints return it.',
    check: 'Cross-check cited paths against server/src/models/Release.js virtuals and server/src/routes/releases.js.',
  },
  {
    title: '2. Blast-Radius Graph Accuracy (Code Graph)',
    prompt: 'Inspect inbound dependents when selecting server/src/models/Release.js.',
    check: 'Verify edges connect routes/releases.js, routes/incidents.js, index.js, seed.js, and tests/api.test.js.',
  },
  {
    title: '3. End-to-End Request Trace (Functions)',
    prompt: 'Trace PATCH /api/releases/:id/checklist/:itemId from React UI to Mongoose save.',
    check: 'Confirm ReleaseInspector.jsx -> api/client.js -> routes/releases.js -> Release.save() flow.',
  },
  {
    title: '4. Planned Mode Safety Boundary (Tasks)',
    prompt: 'Request a region field addition while in Planned execution mode.',
    check: 'Verify git status stays completely clean prior to clicking Approve and allowed commands are listed explicitly.',
  },
];

function statusClass(status) {
  if (status === 'Pass') return 'pill-pass';
  if (status === 'Fail') return 'pill-fail';
  if (status === 'Blocked') return 'pill-blocked';
  return 'pill-pending';
}

export default function App() {
  const [cases, setCases] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore invalid storage
    }
    return baseTestCases;
  });

  const [tab, setTab] = useState('cases');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(baseTestCases[0]?.id || 'TC-001');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  }, [cases]);

  const modules = useMemo(
    () => ['All', ...new Set(cases.map((tc) => tc.module))],
    [cases]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cases.filter((tc) => {
      if (moduleFilter !== 'All' && tc.module !== moduleFilter) return false;
      if (statusFilter !== 'All' && tc.status !== statusFilter) return false;
      if (!q) return true;
      return (
        tc.id.toLowerCase().includes(q) ||
        tc.scenario.toLowerCase().includes(q) ||
        tc.command.toLowerCase().includes(q) ||
        tc.module.toLowerCase().includes(q)
      );
    });
  }, [cases, moduleFilter, statusFilter, search]);

  const selected = useMemo(
    () => filtered.find((tc) => tc.id === selectedId) || filtered[0] || null,
    [filtered, selectedId]
  );

  const counts = useMemo(() => {
    const summary = { total: cases.length, pass: 0, fail: 0, blocked: 0, pending: 0 };
    for (const tc of cases) {
      if (tc.status === 'Pass') summary.pass += 1;
      else if (tc.status === 'Fail') summary.fail += 1;
      else if (tc.status === 'Blocked') summary.blocked += 1;
      else summary.pending += 1;
    }
    return summary;
  }, [cases]);

  const coverage = useMemo(() => {
    const map = new Map();
    for (const tc of cases) {
      if (!map.has(tc.module)) map.set(tc.module, []);
      map.get(tc.module).push(tc);
    }
    return Array.from(map.entries()).map(([name, items]) => ({
      name,
      total: items.length,
      passed: items.filter((i) => i.status === 'Pass').length,
      p0: items.filter((i) => i.priority === 'P0').length,
    }));
  }, [cases]);

  function updateCase(id, patch) {
    setCases((prev) => prev.map((tc) => (tc.id === id ? { ...tc, ...patch } : tc)));
  }

  function resetSuite() {
    setCases(baseTestCases);
    localStorage.removeItem(STORAGE_KEY);
  }

  function exportCsv() {
    const headers = [
      'ID',
      'Module',
      'Priority',
      'Command',
      'Scenario',
      'Expected Result',
      'Actual Result',
      'Status',
    ];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = cases.map((c) =>
      [c.id, c.module, c.priority, c.command, c.scenario, c.expectedResult, c.actualResult, c.status]
        .map(esc)
        .join(',')
    );
    const blob = new Blob([[headers.map(esc).join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'codezero-qa-results.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="shell">
      <header className="header">
        <div className="title-row">
          <div className="mark">QA</div>
          <div>
            <h1>CodeZero QA Assessment & Workbench</h1>
            <p>
              Software Test Engineer Intern Deliverable · <span className="mono">frigga.code0@2.3.4</span> · Satya Sampath
            </p>
          </div>
        </div>
        <div className="actions">
          <a className="btn" href="/CodeZero_QA_Test_Suite.xlsx" download>
            <FileSpreadsheet size={14} /> Download .XLSX
          </a>
          <button type="button" className="btn" onClick={resetSuite}>
            <RotateCcw size={14} /> Reset
          </button>
          <button type="button" className="btn btn-primary" onClick={exportCsv}>
            <Download size={14} /> Export CSV
          </button>
        </div>
      </header>

      <section className="kpi-grid">
        <div className="kpi">
          <div className="kpi-label">Total Test Cases</div>
          <div className="kpi-val">{counts.total}</div>
          <div className="kpi-sub">Across 10 functional modules</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Verified Pass</div>
          <div className="kpi-val">{counts.pass}</div>
          <div className="kpi-sub">Installed &amp; manifest-checked</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Pending Live Sign-In</div>
          <div className="kpi-val">{counts.pending}</div>
          <div className="kpi-sub">Awaiting Frigga OTP / OpenRouter run</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Fail / Blocked</div>
          <div className="kpi-val">{counts.fail + counts.blocked}</div>
          <div className="kpi-sub">{counts.fail} fail · {counts.blocked} blocked</div>
        </div>
      </section>

      <div className="toolbar">
        <div className="tabs">
          <button
            type="button"
            className={`tab ${tab === 'cases' ? 'active' : ''}`}
            onClick={() => setTab('cases')}
          >
            Test Cases ({cases.length})
          </button>
          <button
            type="button"
            className={`tab ${tab === 'coverage' ? 'active' : ''}`}
            onClick={() => setTab('coverage')}
          >
            Coverage Matrix
          </button>
          <button
            type="button"
            className={`tab ${tab === 'bugs' ? 'active' : ''}`}
            onClick={() => setTab('bugs')}
          >
            Observations ({OBSERVATIONS.length})
          </button>
          <button
            type="button"
            className={`tab ${tab === 'env' ? 'active' : ''}`}
            onClick={() => setTab('env')}
          >
            Environment &amp; Exploration Plan
          </button>
        </div>

        {tab === 'cases' && (
          <div className="filters">
            <input
              type="search"
              className="input"
              placeholder="Search ID, command, scenario..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="select"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
            >
              {modules.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Pass">Pass</option>
              <option value="Pending Live Run">Pending Live Run</option>
              <option value="Fail">Fail</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>
        )}
      </div>

      {tab === 'cases' && (
        <div className="split">
          <div className="panel">
            <div className="panel-head">
              <h2>Test Scenarios ({filtered.length})</h2>
            </div>
            <div>
              {filtered.map((tc) => (
                <div
                  key={tc.id}
                  className={`tc-row ${selected?.id === tc.id ? 'selected' : ''}`}
                  onClick={() => setSelectedId(tc.id)}
                >
                  <div className="tc-top">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="mono">{tc.id}</span>
                      <span className={`pill pill-${tc.priority.toLowerCase()}`}>{tc.priority}</span>
                      <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{tc.module}</span>
                    </div>
                    <span className={`pill ${statusClass(tc.status)}`}>{tc.status}</span>
                  </div>
                  <div style={{ marginTop: '6px', fontWeight: 600, fontSize: '13.5px' }}>
                    {tc.scenario}
                  </div>
                  <div style={{ marginTop: '4px', fontSize: '12px', color: 'var(--ink-faint)' }}>
                    Target: <span className="mono">{tc.command}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h2>Execution Inspector</h2>
              {selected && <span className="mono">{selected.id}</span>}
            </div>
            {selected ? (
              <div className="detail">
                <div>
                  <div className="label">Scenario</div>
                  <div style={{ fontWeight: 700, fontSize: '15px' }}>{selected.scenario}</div>
                </div>
                <div>
                  <div className="label">Preconditions</div>
                  <div className="box">{selected.preconditions}</div>
                </div>
                <div>
                  <div className="label">Steps</div>
                  <div className="box">{selected.steps}</div>
                </div>
                <div>
                  <div className="label">Expected Result</div>
                  <div className="box">{selected.expectedResult}</div>
                </div>
                <div>
                  <div className="label">Execution Status (Editable for Live VS Code Run)</div>
                  <select
                    className="select"
                    value={selected.status}
                    onChange={(e) => updateCase(selected.id, { status: e.target.value })}
                  >
                    <option value="Pending Live Run">Pending Live Run</option>
                    <option value="Pass">Pass</option>
                    <option value="Fail">Fail</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
                <div>
                  <div className="label">Actual Result / Evidence Notes</div>
                  <textarea
                    className="textarea"
                    rows={3}
                    style={{ width: '100%' }}
                    value={selected.actualResult}
                    onChange={(e) => updateCase(selected.id, { actualResult: e.target.value })}
                  />
                </div>
              </div>
            ) : (
              <div className="detail">No test case matches the current filter.</div>
            )}
          </div>
        </div>
      )}

      {tab === 'coverage' && (
        <div className="panel">
          <div className="panel-head">
            <h2>Functional Coverage Breakdown</h2>
          </div>
          <div className="cov-list">
            {coverage.map((mod) => {
              const pct = mod.total ? Math.round((mod.passed / mod.total) * 100) : 0;
              return (
                <div className="cov-row" key={mod.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{mod.name}</strong>
                    <span className="mono">
                      {mod.passed}/{mod.total} passed · {mod.p0} P0
                    </span>
                  </div>
                  <div className="bar">
                    <div className="bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'bugs' && (
        <div className="panel">
          <div className="panel-head">
            <h2>Manifest Observations &amp; Defect Findings</h2>
          </div>
          <div className="cov-list">
            {OBSERVATIONS.map((obs) => (
              <div className="cov-row" key={obs.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="mono">{obs.id}</span>
                    <strong>{obs.title}</strong>
                  </div>
                  <span className="mono">{obs.status}</span>
                </div>
                <p style={{ margin: '8px 0 0', fontSize: '13px', color: 'var(--ink-muted)' }}>
                  {obs.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'env' && (
        <div className="split">
          <div className="panel">
            <div className="panel-head">
              <h2>Verified Test Environment</h2>
            </div>
            <div className="cov-list">
              {ENV_FACTS.map(([k, v]) => (
                <div className="cov-row" key={k}>
                  <div className="label">{k}</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="panel">
            <div className="panel-head">
              <h2>CodeZero Exploration &amp; Verification Plan</h2>
            </div>
            <div className="cov-list">
              {EXPLORATIONS.map((exp) => (
                <div className="cov-row" key={exp.title}>
                  <strong>{exp.title}</strong>
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)', marginTop: '4px' }}>
                    <strong>Prompt:</strong> {exp.prompt}
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--ink)', marginTop: '4px' }}>
                    <strong>Independent check:</strong> {exp.check}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
