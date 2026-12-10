// Implements: SW-ALG-04 — one badge per declared allergen, a distinct "may" badge per precautionary one.
export function AllergenBadges({ contains, mayContain }: { contains: string[]; mayContain: string[] }) {
  if (contains.length + mayContain.length === 0) return null;
  return (
    <span className="badges">
      {contains.map(a => <span key={a} className="badge allergen" data-testid="allergen-badge" data-kind="contains">{a}</span>)}
      {mayContain.map(a => <span key={'may-' + a} className="badge may" data-testid="allergen-badge" data-kind="may">may: {a}</span>)}
    </span>
  );
}
