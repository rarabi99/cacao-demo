import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const REQ_FILES = ['stk.yaml', 'sys.yaml', 'sw.yaml'];

function read(dir, name) {
  const p = join(dir, name);
  return existsSync(p) ? parse(readFileSync(p, 'utf8')) : null;
}

const norm = r => ({ ...r, derivedFrom: r.derivedFrom || [], description: String(r.description || '').trimEnd() });

export function loadSource(dir, { includeLive = false } = {}) {
  const project = read(dir, 'project.yaml') || {};
  const features = read(dir, 'features.yaml') || [];
  const files = includeLive ? [...REQ_FILES, 'live-change.yaml'] : REQ_FILES;
  const reqs = files.flatMap(f => read(dir, f) || []).map(norm);
  return { project, features, reqs };
}
