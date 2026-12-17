import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const testCasesPath = path.join(rootDir, 'data', 'testCases.json');
const sheetsDir = path.join(rootDir, 'sheets');

fs.mkdirSync(sheetsDir, { recursive: true });

const testCases = JSON.parse(fs.readFileSync(testCasesPath, 'utf8'));

function writeCsvExport() {
  const headers = [
    'ID',
    'Module',
    'Priority',
    'Command / Setting',
    'Scenario',
    'Preconditions',
    'Steps',
    'Expected Result',
    'Actual Result',
    'Status',
  ];
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const rows = testCases.map((tc) =>
    [
      tc.id,
      tc.module,
      tc.priority,
      tc.command,
      tc.scenario,
      tc.preconditions,
      tc.steps.replace(/\n/g, ' | '),
      tc.expectedResult,
      tc.actualResult,
      tc.status,
    ]
      .map(escape)
      .join(',')
  );
  fs.writeFileSync(
    path.join(sheetsDir, 'test-cases.csv'),
    [headers.map(escape).join(','), ...rows].join('\n'),
    'utf8'
  );
}

async function generateWorkbook() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Satya Sampath';
  workbook.created = new Date();

  const headerFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1C1B18' } };
  const headerFont = { color: { argb: 'FFFFFFFF' }, bold: true, size: 11 };

  // 1. Summary Sheet
  const summarySheet = workbook.addWorksheet('Summary');
  summarySheet.columns = [
    { header: 'Field', key: 'field', width: 28 },
    { header: 'Value', key: 'value', width: 72 },
  ];
  summarySheet.getRow(1).fill = headerFill;
  summarySheet.getRow(1).font = headerFont;

  const statusCounts = testCases.reduce((acc, tc) => {
    acc[tc.status] = (acc[tc.status] || 0) + 1;
    return acc;
  }, {});

  summarySheet.addRows([
    { field: 'Product Under Test', value: 'CodeZero AI IDE (frigga.code0)' },
    { field: 'Extension Version', value: '2.3.4 (Build 52, commit 9cb6095ab30b5277419255a7867a5611bd610d8f)' },
    { field: 'IDE & OS Environment', value: 'VS Code 1.149.0 on Windows 11 Home Single Language (10.0.26300 x64)' },
    { field: 'Target Test Repository', value: 'https://github.com/SATYA-916/shipgate-release-tracker' },
    { field: 'Total Test Cases', value: testCases.length },
    { field: 'Passed (Local / Static Checks)', value: statusCounts['Pass'] || 0 },
    { field: 'Pending Live Sign-In Run', value: statusCounts['Pending Live Run'] || 0 },
    { field: 'Failed', value: statusCounts['Fail'] || 0 },
    { field: 'Blocked', value: statusCounts['Blocked'] || 0 },
  ]);

  // 2. Test Cases Sheet
  const tcSheet = workbook.addWorksheet('Test_Cases', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  tcSheet.columns = [
    { header: 'ID', key: 'id', width: 10 },
    { header: 'Module', key: 'module', width: 26 },
    { header: 'Priority', key: 'priority', width: 10 },
    { header: 'Command / Setting', key: 'command', width: 28 },
    { header: 'Scenario', key: 'scenario', width: 42 },
    { header: 'Preconditions', key: 'preconditions', width: 34 },
    { header: 'Steps', key: 'steps', width: 46 },
    { header: 'Expected Result', key: 'expectedResult', width: 42 },
    { header: 'Actual Result', key: 'actualResult', width: 38 },
    { header: 'Status', key: 'status', width: 18 },
  ];
  tcSheet.getRow(1).fill = headerFill;
  tcSheet.getRow(1).font = headerFont;

  for (const tc of testCases) {
    const row = tcSheet.addRow(tc);
    row.alignment = { vertical: 'top', wrapText: true };
  }

  // 3. Coverage Matrix Sheet
  const covSheet = workbook.addWorksheet('Coverage_Matrix');
  covSheet.columns = [
    { header: 'Functional Area', key: 'module', width: 32 },
    { header: 'Test Case IDs', key: 'ids', width: 38 },
    { header: 'Total', key: 'total', width: 10 },
    { header: 'P0', key: 'p0', width: 8 },
    { header: 'P1', key: 'p1', width: 8 },
    { header: 'P2', key: 'p2', width: 8 },
  ];
  covSheet.getRow(1).fill = headerFill;
  covSheet.getRow(1).font = headerFont;

  const byModule = new Map();
  for (const tc of testCases) {
    if (!byModule.has(tc.module)) byModule.set(tc.module, []);
    byModule.get(tc.module).push(tc);
  }
  for (const [module, items] of byModule.entries()) {
    covSheet.addRow({
      module,
      ids: items.map((i) => i.id).join(', '),
      total: items.length,
      p0: items.filter((i) => i.priority === 'P0').length,
      p1: items.filter((i) => i.priority === 'P1').length,
      p2: items.filter((i) => i.priority === 'P2').length,
    });
  }

  // 4. Bug Reports Template Sheet
  const bugSheet = workbook.addWorksheet('Bug_Reports');
  bugSheet.columns = [
    { header: 'Bug ID', key: 'bugId', width: 12 },
    { header: 'Title', key: 'title', width: 40 },
    { header: 'Severity', key: 'severity', width: 12 },
    { header: 'Priority', key: 'priority', width: 12 },
    { header: 'Status', key: 'status', width: 22 },
    { header: 'Environment', key: 'environment', width: 30 },
    { header: 'Steps to Reproduce', key: 'steps', width: 45 },
    { header: 'Expected vs Actual', key: 'expectedActual', width: 45 },
  ];
  bugSheet.getRow(1).fill = headerFill;
  bugSheet.getRow(1).font = headerFont;

  bugSheet.addRows([
    {
      bugId: 'OBS-001',
      title: 'Windows npm-installed Claude/Copilot .cmd wrappers incompatible with SDK launch',
      severity: 'Medium',
      priority: 'P1',
      status: 'Documented / Needs Live Repro',
      environment: 'Windows 11 x64, VS Code 1.149.0, frigga.code0@2.3.4',
      steps: '1. Install claude or copilot globally via npm on Windows.\n2. Open CodeZero Chat provider menu.\n3. Observe auto-detection vs manual Locate a CLI flow.',
      expectedActual: 'Expected: Clear guided fallback if .cmd wrapper is detected on PATH. Actual: Per manifest lines 297 & 305, .cmd fails to spawn and requires manual native .exe / npm-loader.js path.',
    },
    {
      bugId: 'OBS-002',
      title: 'Marketplace Q&A tab disabled (`qna: false`) despite inline troubleshooting guide',
      severity: 'Low',
      priority: 'P3',
      status: 'Verified in Manifest',
      environment: 'VS Code Marketplace + package.json line 20',
      steps: '1. Open VS Code Marketplace listing for frigga.code0.\n2. Inspect tabs and extension package.json.',
      expectedActual: 'Expected: Users have direct Q&A discoverability. Actual: `qna: false` hides Marketplace Q&A tab; users must visit GitHub Issues or email hello@frigga.cloud.',
    },
  ]);

  const outPath = path.join(sheetsDir, 'CodeZero_QA_Test_Suite.xlsx');
  await workbook.xlsx.writeFile(outPath);
  const publicDir = path.join(rootDir, 'web', 'public');
  fs.mkdirSync(publicDir, { recursive: true });
  fs.copyFileSync(outPath, path.join(publicDir, 'CodeZero_QA_Test_Suite.xlsx'));
  console.log('Generated sheets/CodeZero_QA_Test_Suite.xlsx, web/public/CodeZero_QA_Test_Suite.xlsx, and sheets/test-cases.csv');
}

writeCsvExport();
generateWorkbook().catch((err) => {
  console.error(err);
  process.exit(1);
});
