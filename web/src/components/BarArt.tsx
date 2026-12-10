// Decorative chocolate bar drawn from the cocoa percentage in the name.
export function BarArt({ name, big = false }: { name: string; big?: boolean }) {
  const pct = Number(/(\d+)%/.exec(name)?.[1] ?? 60);
  const l = Math.round(48 - (pct - 40) * 0.5);
  const bg = `hsl(22 45% ${l}%)`;
  return (
    <div className={big ? 'bar-art big' : 'bar-art'} style={{ background: bg }} aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => <span key={i} />)}
    </div>
  );
}
