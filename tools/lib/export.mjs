// Paste-ready exports for Xaltriq: one Markdown file per feature, a CSV, and a trace matrix.
import { checkTrace, levelOf } from './check.mjs';

const STATUS = 'Draft';

export function toFeatureMarkdown(feature, reqs) {
  const out = [
    `# ${feature.title}`,
    '',
    '## Feature',
    '',
    `Title: ${feature.title}`,
    `Tags: ${(feature.tags || []).join(', ')}`,
    'Description:',
    '',
    String(feature.description || '').trimEnd(),
    '',
    `## Requirements (${reqs.length})`,
  ];
  for (const r of reqs) {
    out.push('', '---', '', `### ${r.summary}`, '', `Summary: ${r.summary}`, 'Description:', '', r.description, '', `Type: ${r.type}`, `Status: ${STATUS}`);
  }
  return out.join('\n') + '\n';
}

const csvField = v => {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(reqs, features) {
  const title = new Map(features.map(f => [f.key, f.title]));
  const rows = [['Feature', 'Identifier', 'Summary', 'Description', 'Type', 'Status']];
  for (const r of reqs) rows.push([title.get(r.feature) ?? r.feature, r.id, r.summary, r.description, r.type, STATUS]);
  return rows.map(row => row.map(csvField).join(',')).join('\n') + '\n';
}

export function toMatrix(reqs) {
  const count = l => reqs.filter(r => levelOf(r.id) === l).length;
  const lines = [
    '# Trace matrix',
    '',
    `Stakeholder needs: ${count('STK')} · System requirements: ${count('SYS')} · Software requirements: ${count('SW')}`,
    '',
    '| Stakeholder need | System requirement | Software requirements |',
    '|---|---|---|',
  ];
  for (const s of reqs.filter(r => levelOf(r.id) === 'SYS')) {
    const sw = reqs.filter(r => levelOf(r.id) === 'SW' && r.derivedFrom.includes(s.id)).map(r => r.id);
    lines.push(`| ${s.derivedFrom.join(', ')} | ${s.id} | ${sw.join(', ')} |`);
  }
  return lines.join('\n') + '\n';
}

export function buildExport(model) {
  const errors = checkTrace(model);
  if (errors.length) throw new Error(`Trace check failed:\n${errors.join('\n')}`);
  const { project, features, reqs } = model;
  const files = {
    '00-project.md': `# Project\n\nTitle: ${project.title}\nDescription:\n\n${String(project.description || '').trimEnd()}\n`,
    'requirements.csv': toCsv(reqs, features),
    'trace-matrix.md': toMatrix(reqs),
  };
  features.forEach((f, i) => {
    files[`${String(i + 1).padStart(2, '0')}-${f.key}.md`] = toFeatureMarkdown(f, reqs.filter(r => r.feature === f.key));
  });
  return { files };
}
