// Data for the interactive traceability explorer.
const COMP_RE = /SWA-[A-Z]+(?:-[A-Z]+)*/g;
const DESC_RE = /^- \*\*(SWA-[A-Z/ -]+?)\*\* — (.+)$/gm;

export function buildTraceData({ features, reqs }, liveIds = []) {
  const live = new Set(liveIds);
  const compDesc = {};
  for (const f of features) {
    for (const m of String(f.description || '').matchAll(DESC_RE)) {
      for (const id of m[1].split('/').map(s => s.trim())) compDesc[id] = m[2].trim();
    }
  }
  const comps = new Map();
  for (const r of reqs.filter(r => r.id.startsWith('SW-'))) {
    for (const id of new Set(String(r.description).match(COMP_RE) || [])) {
      if (!comps.has(id)) comps.set(id, { id, desc: compDesc[id] || '', parents: [] });
      comps.get(id).parents.push(r.id);
    }
  }
  return {
    features: features.map((f, i) => ({ key: f.key, title: f.title, n: i + 1 })),
    reqs: reqs.map(r => ({ id: r.id, feature: r.feature, summary: r.summary, description: r.description, type: r.type, parents: r.derivedFrom, live: live.has(r.id) })),
    comps: [...comps.values()],
    compDesc,
  };
}
