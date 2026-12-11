// Builds Xaltriq test plans, test cases and cycle results from the automated test results (JUnit)
// and the step descriptions in xaltriq/source/tests-*.yaml.

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unescape = s => s.replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => ENT[e]).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
const attr = (tag, name) => { const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag); return m ? unescape(m[1]) : undefined; };

/** suite: 'api' | 'web' | 'e2e' — which JUnit file the XML came from. */
export function parseJunit(xml, suite) {
  const out = [];
  const suiteRe = /<testsuite\b([^>]*)>([\s\S]*?)<\/testsuite>/g;
  for (const [, sAttrs, body] of xml.matchAll(suiteRe)) {
    const run = suite === 'e2e' ? attr(sAttrs, 'hostname') ?? 'e2e' : 'unit';
    const caseRe = /<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g;
    for (const [, cAttrs, inner = ''] of body.matchAll(caseRe)) {
      const raw = attr(cAttrs, 'name') ?? '';
      const name = raw.slice(Math.max(0, raw.indexOf('[')));
      const cls = attr(cAttrs, 'classname') ?? '';
      const status = /<(failure|error)\b/.test(inner) ? 'failed' : /<skipped\b/.test(inner) ? 'skipped' : 'passed';
      out.push({ name, file: suite === 'e2e' ? `e2e/tests/${cls}` : `${suite}/${cls}`, run, status, time: Number(attr(cAttrs, 'time') ?? 0) });
    }
  }
  return out;
}

export const reqIdsOf = name => [...name.matchAll(/\[((?:SYS|SW)-[A-Z]+-\d+)\]/g)].map(m => m[1]);
const titleOf = name => name.replace(/^(\s*\[[^\]]+\])+\s*/, '');
const sentence = s => { const t = String(s).trim(); return /[.!?]$/.test(t) ? t : t + '.'; };
const reEscape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function stepsFor(d, mainReq, title, file) {
  if (Array.isArray(d.steps)) {
    const steps = d.steps.map(s => ({ procedure: sentence(s.do), pass: sentence(s.pass), fail: sentence(s.fail) }));
    steps.push({ procedure: `Run the automated test: npm run test:e2e -- -g "${mainReq}"`,
      pass: 'The runner reports the test as passed on iPad landscape and portrait.', fail: 'The runner reports the test as failed on either profile.' });
    return steps;
  }
  const ws = file.split('/')[0];
  return [
    { procedure: `Set up: ${sentence(d.given)}`, pass: 'The setup is in place as described.', fail: 'The setup cannot be established; mark the test blocked, not failed.' },
    { procedure: `Act: ${sentence(d.when)}`, pass: sentence(d.then), fail: 'The observed result differs from the pass criteria.' },
    { procedure: `Run the automated test: npm test -w ${ws} -- -t "${reEscape(title)}"`, pass: 'The runner reports the test as passed.', fail: 'The runner reports the test as failed.' },
  ];
}

/** model: { features, reqs } ; executions: parseJunit results ; details: { [testName]: {...} } */
export function buildTestModel(model, executions, details, { liveIds = [] } = {}) {
  const reqById = new Map(model.reqs.map(r => [r.id, r]));
  const byName = new Map();
  for (const e of executions) {
    if (!byName.has(e.name)) byName.set(e.name, { name: e.name, file: e.file, results: [] });
    byName.get(e.name).results.push({ run: e.run, status: e.status, time: e.time });
  }
  const plans = new Map();
  const cases = [];
  for (const t of byName.values()) {
    const [mainReq, ...also] = reqIdsOf(t.name);
    const req = reqById.get(mainReq);
    const d = details[t.name];
    if (!req || !d) continue;
    const level = mainReq.startsWith('SYS-') ? 'SYS' : 'SW';
    const feature = model.features.find(f => f.key === req.feature);
    const planId = `TP-${req.feature.toUpperCase()}-${level}`;
    if (!plans.has(planId)) plans.set(planId, {
      id: planId, feature: req.feature, level, target: feature?.title ?? req.feature,
      title: `${level === 'SYS' ? 'System' : 'Software'} tests — ${feature?.title ?? req.feature}`,
      fOrder: model.features.indexOf(feature),
    });
    const title = titleOf(t.name);
    cases.push({
      plan: planId, mainReq, alsoVerifies: also, title, name: t.name, file: t.file,
      objective: d.objective ? sentence(d.objective) : `Verify ${mainReq}: given ${String(d.given).trim()}, when ${String(d.when).trim()}, then ${sentence(d.then)}`,
      priority: d.priority ?? 'medium', scope: 'Requirement level', live: liveIds.includes(mainReq),
      steps: stepsFor(d, mainReq, title, t.file), results: t.results,
    });
  }
  const planList = [...plans.values()].sort((a, b) => a.fOrder - b.fOrder || (a.level === 'SYS' ? -1 : 1));
  const pIdx = new Map(planList.map((p, i) => [p.id, i]));
  cases.sort((a, b) => pIdx.get(a.plan) - pIdx.get(b.plan) || a.mainReq.localeCompare(b.mainReq, 'en', { numeric: true }));
  const seq = {};
  for (const c of cases) { seq[c.mainReq] = (seq[c.mainReq] ?? 0) + 1; c.id = `TC-${c.mainReq}-${String(seq[c.mainReq]).padStart(2, '0')}`; }
  return { plans: planList.map(({ fOrder, ...p }) => p), cases };
}

export function checkTestTrace(model, tm, executions, details) {
  const errs = [];
  const ids = new Set(model.reqs.map(r => r.id));
  const names = new Set(executions.map(e => e.name));
  for (const n of names) {
    if (reqIdsOf(n).length === 0 || reqIdsOf(n).some(id => !ids.has(id))) errs.push(`Unknown requirement in test: ${n}`);
    if (!details[n]) errs.push(`No steps for test: ${n}`);
  }
  for (const n of Object.keys(details)) if (!names.has(n)) errs.push(`Steps for unknown test: ${n}`);
  const verified = new Set(tm.cases.flatMap(c => [c.mainReq, ...c.alsoVerifies]));
  for (const r of model.reqs) if (/^(SYS|SW)-/.test(r.id) && !verified.has(r.id)) errs.push(`Not verified by any test: ${r.id}`);
  return [...new Set(errs)];
}
