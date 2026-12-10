// Traceability rules for the CocoaTrace Xaltriq content.
const AREAS = 'SHOP|ALG|HEAT|REC|ORI|ARC';
const PATTERNS = {
  STK: /^STK-\d{2}$/,
  SYS: new RegExp(`^SYS-(${AREAS})-\\d{2}$`),
  SW: new RegExp(`^SW-(${AREAS})-\\d{2}$`),
};
const PARENT_LEVEL = { SYS: 'STK', SW: 'SYS' };

export const levelOf = id => String(id).split('-')[0];

export function checkTrace({ features, reqs }) {
  const errors = [];
  const featureKeys = new Set(features.map(f => f.key));
  const byId = new Map();

  for (const r of reqs) {
    const level = levelOf(r.id);
    if (!PATTERNS[level] || !PATTERNS[level].test(r.id)) errors.push(`${r.id}: id does not match the ID pattern`);
    if (byId.has(r.id)) errors.push(`duplicate ${r.id}`);
    byId.set(r.id, r);
    if (!featureKeys.has(r.feature)) errors.push(`${r.id}: unknown feature key "${r.feature}"`);
    if (!String(r.summary || '').startsWith(`${r.id} `)) errors.push(`${r.id}: summary must start with "${r.id} "`);
  }

  const covered = new Set();
  for (const r of reqs) {
    const level = levelOf(r.id);
    const want = PARENT_LEVEL[level];
    if (!want) continue;
    const parents = r.derivedFrom || [];
    if (parents.length === 0) errors.push(`${r.id}: no parent (derivedFrom is empty)`);
    const firstLine = String(r.description || '').split('\n')[0];
    if (firstLine !== `Derived from: ${parents.join(', ')}`) {
      errors.push(`${r.id}: description must start with "Derived from: ${parents.join(', ')}"`);
    }
    for (const p of parents) {
      if (!byId.has(p)) errors.push(`${r.id}: parent ${p} does not exist`);
      else if (levelOf(p) !== want) errors.push(`${r.id}: parent ${p} must be a ${want} requirement`);
      else covered.add(p);
    }
  }

  for (const r of reqs) {
    const level = levelOf(r.id);
    if ((level === 'STK' || level === 'SYS') && !covered.has(r.id)) {
      errors.push(`${r.id}: uncovered (no ${level === 'STK' ? 'SYS' : 'SW'} requirement derives from it)`);
    }
  }
  return errors;
}
