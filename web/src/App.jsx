import { useEffect, useMemo, useState } from 'react';
import { Bug, CheckCircle2, ClipboardCheck, Download, FileSpreadsheet, Layers, RotateCcw, Terminal } from 'lucide-react';
import baseTestCases from '../../data/testCases.json';

const STORAGE_KEY = 'codezero_qa_suite_v2';
const BUG_STORAGE_KEY = 'codezero_qa_bugs_v1';

const INITIAL_OBSERVATIONS = [
  {
    id: 'OBS-001',
    severity: 'Medium',
    priority: 'P1',
    status: 'Needs Live Repro',
    title: 'Windows npm-installed Claude Code / Copilot .cmd wrappers incompatible with SDK launch',
    steps: '1. Install claude or copilot globally via npm on Windows.\n2. Open CodeZero Chat provider dropdown.\n3. Observe auto-detection vs manual Locate a CLI flow.',
    detail:
      'In frigga.code0-2.3.4/package.json (lines 295-306), code0.providerPaths warns that claude.cmd and copilot.cmd cannot be started by their respective SDKs on Windows and require manual native .exe or npm-loader.js paths.',
  },
  {
    id: 'OBS-002',
    severity: 'Low',
    priority: 'P3',
    status: 'Verified in Manifest',
    steps: '1. Open VS Code Marketplace listing for frigga.code0.\n2. Inspect package.json line 20.',
    detail:
      'Extension manifest explicitly sets qna: false (line 20). Users troubleshooting setup must navigate to GitHub Issues or email hello@frigga.cloud.',
  },
];

const AUDITED_COMMANDS = [
  'code0.signIn', 'code0.signOut', 'code0.openrouter.connect', 'code0.openrouter.pasteKey',
  'code0.openrouter.status', 'code0.openrouter.disconnect', 'code0.addRepository', 'code0.shareRepositories',
  'code0.removeRepository', 'code0.reindexRepository', 'code0.indexStatus', 'code0.openRepoGraph',
  'code0.openGraph', 'code0.toggleInlineBlame', 'code0.checkForUpdates', 'codezero.refreshFiles',
  'codezero.tool.graph', 'codezero.tool.chat', 'codezero.tool.tracing', 'codezero.tool.tasks',
  'codezero.tool.codegraph', 'codezero.openChat',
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

  const [bugs, setBugs] = useState(() => {
    try {
      const saved = localStorage.getItem(BUG_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore invalid storage
    }
    return INITIAL_OBSERVATIONS;
  });

  const [bugDraft, setBugDraft] = useState({
    title: '',
    severity: 'Medium',
    priority: 'P1',
    steps: '',
    detail: '',
  });

  const [tab, setTab] = useState('cases');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(baseTestCases[0]?.id || 'TC-001');
  const [auditReport, setAuditReport] = useState(null);

  function runSuiteAudit() {
    const p0Count = cases.filter((c) => c.priority === 'P0').length;
    const mappedCommands = AUDITED_COMMANDS.filter((cmd) =>
      cases.some((c) => c.command === cmd)
    ).length;
    const withPreconditions = cases.filter((c) => c.preconditions && c.steps && c.expectedResult).length;
    setAuditReport({
      p0Count,
      mappedCommands,
      totalCommands: AUDITED_COMMANDS.length,
      completenessPct: Math.round((withPreconditions / cases.length) * 100),
      checkedAt: new Date().toLocaleTimeString(),
    });
  }

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  }, [cases]);

  useEffect(() => {
    localStorage.setItem(BUG_STORAGE_KEY, JSON.stringify(bugs));
  }, [bugs]);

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
    const summary = { total: cases.length, pass: 0, fail: 0, blocked: 0, pending: 0, p0: 0, p1: 0, p2: 0 };
    for (const tc of cases) {
      if (tc.status === 'Pass') summary.pass += 1;
      else if (tc.status === 'Fail') summary.fail += 1;
      else if (tc.status === 'Blocked') summary.blocked += 1;
      else summary.pending += 1;

      if (tc.priority === 'P0') summary.p0 += 1;
      else if (tc.priority === 'P1') summary.p1 += 1;
      else summary.p2 += 1;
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
      pending: items.filter((i) => i.status === 'Pending Live Run').length,
      p0: items.filter((i) => i.priority === 'P0').length,
      p1: items.filter((i) => i.priority === 'P1').length,
    }));
  }, [cases]);

  function updateCase(id, patch) {
    setCases((prev) => prev.map((tc) => (tc.id === id ? { ...tc, ...patch } : tc)));
  }

  function addBugReport(e) {
    e.preventDefault();
    if (!bugDraft.title.trim()) return;
    const nextId = `BUG-${String(bugs.length + 1).padStart(3, '0')}`;
    setBugs((prev) => [
      {
        id: nextId,
        severity: bugDraft.severity,
        priority: bugDraft.priority,
        status: 'Logged in Session',
        title: bugDraft.title.trim(),
        steps: bugDraft.steps.trim() || 'Recorded during live VS Code run.',
        detail: bugDraft.detail.trim(),
      },
      ...prev,
    ]);
    setBugDraft({ title: '', severity: 'Medium', priority: 'P1', steps: '', detail: '' });
  }

  function resetSuite() {
    setCases(baseTestCases);
    setBugs(INITIAL_OBSERVATIONS);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(BUG_STORAGE_KEY);
  }

  function exportMarkdownReport() {
    const lines = [
      `# CodeZero QA Execution Report (frigga.code0@2.3.4)`,
      `- Total Cases: ${counts.total} (P0: ${counts.p0}, P1: ${counts.p1}, P2: ${counts.p2})`,
      `- Verified Pass: ${counts.pass} | Pending Live Sign-In: ${counts.pending} | Fail: ${counts.fail} | Blocked: ${counts.blocked}`,
      ``,
      `## Module Breakdown`,
      ...coverage.map((m) => `- **${m.name}:** ${m.passed}/${m.total} passed (${m.p0} P0)`),
      ``,
      `## Logged Observations & Defects`,
      ...bugs.map((b) => `- **${b.id} (${b.priority} · ${b.severity}):** ${b.title} — ${b.detail}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'codezero-qa-executive-report.md';
    link.click();
    URL.revokeObjectURL(url);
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
    <>
      <header className="nav-banner">
        <div className="nav-inner">
          <div className="title-row">
            <div className="mark">QA</div>
            <div>
              <h1>CodeZero QA Telemetry &amp; Test Workbench</h1>
              <p>
                Software Test Engineer Intern Assessment · Target: <span className="mono" style={{ background: '#1a3328', color: '#a7f3d0', borderColor: '#2b4e3e' }}>frigga.code0@2.3.4</span>
              </p>
            </div>
          </div>
          <div className="actions">
            <button type="button" className="btn btn-nav" onClick={runSuiteAudit}>
              <ClipboardCheck size={14} /> Audit Suite Coverage
            </button>
            <a className="btn btn-nav" href="/CodeZero_QA_Test_Suite.xlsx" download>
              <FileSpreadsheet size={14} /> Download .XLSX
            </a>
            <button type="button" className="btn btn-nav" onClick={exportMarkdownReport}>
              <Download size={14} /> Report .MD
            </button>
            <button type="button" className="btn btn-nav" onClick={resetSuite}>
              <RotateCcw size={14} /> Reset
            </button>
            <button type="button" className="btn btn-primary" onClick={exportCsv}>
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>
      </header>

      <div className="shell">
        {auditReport && (
          <div className="cov-row" style={{ marginBottom: '16px', background: '#ecfdf5', borderColor: '#a7f3d0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <strong>
                Suite Quality Audit ({auditReport.checkedAt}): {auditReport.completenessPct}% spec completeness · {auditReport.p0Count} P0 critical paths · {auditReport.mappedCommands}/{auditReport.totalCommands} extension commands mapped
              </strong>
              <button type="button" className="btn" style={{ padding: '3px 9px', fontSize: '12px' }} onClick={() => setAuditReport(null)}>
                Dismiss
              </button>
            </div>
          </div>
        )}
        <section className="kpi-grid">
          <div className="kpi">
            <div className="kpi-head">
              <div className="kpi-label">Test Suite Scope</div>
              <ClipboardCheck size={16} color="#059669" />
            </div>
            <div className="kpi-val">{counts.total} Cases</div>
            <div className="priority-strip" title={`P0: ${counts.p0}, P1: ${counts.p1}, P2: ${counts.p2}`}>
              <div style={{ width: `${(counts.p0 / counts.total) * 100}%`, background: '#e11d48' }} />
              <div style={{ width: `${(counts.p1 / counts.total) * 100}%`, background: '#d97706' }} />
              <div style={{ width: `${(counts.p2 / counts.total) * 100}%`, background: '#64748b' }} />
            </div>
            <div className="kpi-sub" style={{ marginTop: '6px' }}>
              {counts.p0} P0 · {counts.p1} P1 · {counts.p2} P2
            </div>
          </div>
          <div className="kpi">
            <div className="kpi-head">
              <div className="kpi-label">Verified Locally</div>
              <CheckCircle2 size={16} color="#047857" />
            </div>
            <div className="kpi-val">{counts.pass}</div>
            <div className="kpi-sub">Install + manifest audit verified</div>
          </div>
          <div className="kpi">
            <div className="kpi-head">
              <div className="kpi-label">Pending Live Sign-In</div>
              <Layers size={16} color="#0369a1" />
            </div>
            <div className="kpi-val">{counts.pending}</div>
            <div className="kpi-sub">Requires interactive Frigga OTP auth</div>
          </div>
          <div className="kpi">
            <div className="kpi-head">
              <div className="kpi-label">Observations &amp; Bugs</div>
              <Bug size={16} color="#be123c" />
            </div>
            <div className="kpi-val">{bugs.length}</div>
            <div className="kpi-sub">{counts.fail} failed · {counts.blocked} blocked runs</div>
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
              Bug Reports ({bugs.length})
            </button>
            <button
              type="button"
              className={`tab ${tab === 'env' ? 'active' : ''}`}
              onClick={() => setTab('env')}
            >
              Manifest &amp; Exploration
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
              <h2>Module Risk &amp; Coverage Matrix</h2>
            </div>
            <div className="cov-list">
              {coverage.map((mod) => {
                const passPct = mod.total ? (mod.passed / mod.total) * 100 : 0;
                const pendPct = mod.total ? (mod.pending / mod.total) * 100 : 0;
                return (
                  <div className="cov-row" key={mod.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <strong>{mod.name}</strong>
                      <span className="mono">
                        {mod.passed}/{mod.total} passed · {mod.p0} P0 · {mod.p1} P1
                      </span>
                    </div>
                    <div className="bar">
                      <div style={{ width: `${passPct}%`, background: '#059669' }} />
                      <div style={{ width: `${pendPct}%`, background: '#38bdf8' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'bugs' && (
          <div className="split">
            <div className="panel">
              <div className="panel-head">
                <h2>Logged Findings &amp; Observations ({bugs.length})</h2>
              </div>
              <div className="cov-list">
                {bugs.map((obs) => (
                  <div className="cov-row" key={obs.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span className="mono">{obs.id}</span>
                        <span className={`pill pill-${obs.priority.toLowerCase()}`}>{obs.priority}</span>
                        <strong>{obs.title}</strong>
                      </div>
                      <span className="mono">{obs.status}</span>
                    </div>
                    <p style={{ margin: '8px 0 6px', fontSize: '13px', color: 'var(--ink-muted)' }}>
                      {obs.detail}
                    </p>
                    <div className="box" style={{ fontSize: '12px' }}>{obs.steps}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Log New Defect (Live QA Session)</h2>
              </div>
              <form className="detail" onSubmit={addBugReport}>
                <div>
                  <div className="label">Bug Title *</div>
                  <input
                    className="input"
                    style={{ width: '100%' }}
                    required
                    placeholder="e.g. Graph reset button fails after filtering"
                    value={bugDraft.title}
                    onChange={(e) => setBugDraft({ ...bugDraft, title: e.target.value })}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <div className="label">Severity</div>
                    <select
                      className="select"
                      style={{ width: '100%' }}
                      value={bugDraft.severity}
                      onChange={(e) => setBugDraft({ ...bugDraft, severity: e.target.value })}
                    >
                      <option>Critical</option>
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </div>
                  <div>
                    <div className="label">Priority</div>
                    <select
                      className="select"
                      style={{ width: '100%' }}
                      value={bugDraft.priority}
                      onChange={(e) => setBugDraft({ ...bugDraft, priority: e.target.value })}
                    >
                      <option>P0</option>
                      <option>P1</option>
                      <option>P2</option>
                      <option>P3</option>
                    </select>
                  </div>
                </div>
                <div>
                  <div className="label">Steps to Reproduce</div>
                  <textarea
                    className="textarea"
                    rows={3}
                    style={{ width: '100%' }}
                    placeholder="1. Open CodeZero...&#10;2. Run..."
                    value={bugDraft.steps}
                    onChange={(e) => setBugDraft({ ...bugDraft, steps: e.target.value })}
                  />
                </div>
                <div>
                  <div className="label">Expected vs Actual Behavior</div>
                  <textarea
                    className="textarea"
                    rows={3}
                    style={{ width: '100%' }}
                    placeholder="Describe observed defect..."
                    value={bugDraft.detail}
                    onChange={(e) => setBugDraft({ ...bugDraft, detail: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  <Bug size={14} /> Append Bug Report
                </button>
              </form>
            </div>
          </div>
        )}

        {tab === 'env' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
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

            <div className="panel">
              <div className="panel-head">
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Terminal size={16} /> Audited Extension Commands ({AUDITED_COMMANDS.length} from package.json)
                </h2>
              </div>
              <div className="cmd-grid">
                {AUDITED_COMMANDS.map((cmd) => {
                  const linked = cases.filter((c) => c.command === cmd);
                  return (
                    <button
                      type="button"
                      className="cmd-chip"
                      key={cmd}
                      style={{ textAlign: 'left', cursor: linked.length ? 'pointer' : 'default' }}
                      onClick={() => {
                        if (linked.length) {
                          setSelectedId(linked[0].id);
                          setModuleFilter('All');
                          setStatusFilter('All');
                          setTab('cases');
                        }
                      }}
                    >
                      <div className="mono">{cmd}</div>
                      <div style={{ marginTop: '5px', fontSize: '11.5px', color: 'var(--ink-faint)' }}>
                        {linked.length ? `Covered by: ${linked.map((l) => l.id).join(', ')} (click to inspect)` : 'Referenced in manifest audit'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
