import { useState } from 'react';
import { api, type Product } from '../api';
import { euro } from '../format';
import { usePoll } from '../usePoll';
import { AllergenBadges } from '../components/AllergenBadges';
import { BarArt } from '../components/BarArt';
import { Req } from '../overlay/Overlay';

const ALLERGENS = ['milk', 'nuts', 'soy'];

export function Catalog() {
  const [exclude, setExclude] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState(false);

  // Implements: SW-ALG-01, SW-REC-04 — filtered catalog, refreshed every 3 s.
  usePoll(() => {
    api.products(exclude).then(p => { setProducts(p); setError(false); }, () => setError(true));
  }, [exclude.join(',')]);

  const toggle = (a: string) =>
    setExclude(x => (x.includes(a) ? x.filter(y => y !== a) : [...x, a]).sort((p, q) => ALLERGENS.indexOf(p) - ALLERGENS.indexOf(q)));

  return (
    <section className="catalog">
      <div className="filter" role="group" aria-label="Allergen filter">
        <span className="filter-label">Leave out</span>
        {ALLERGENS.map(a => (
          <button key={a} type="button" className="chip" aria-pressed={exclude.includes(a)} onClick={() => toggle(a)}>No {a}</button>
        ))}
        <Req k="allergen-filter" />
      </div>
      {error && <p className="notice warn" role="alert">Can't reach the shop right now. Retrying…</p>}
      {products && products.length === 0 && (
        <div className="empty">
          <p>No bars match this filter.</p>
          <button type="button" className="btn secondary" onClick={() => setExclude([])}>Clear filter</button>
        </div>
      )}
      <div className="grid">
        {products?.map(p => (
          <a key={p.id} href={`#/p/${p.id}`} className={p.recalled ? 'card recalled' : 'card'} aria-label={`${p.name}, ${euro(p.priceCents)}`}>
            <BarArt name={p.name} />
            <div className="card-body">
              <h2>{p.name}</h2>
              <Req k="catalog-card" />
              <p className="price">{euro(p.priceCents)}</p>
              <AllergenBadges contains={p.contains} mayContain={p.mayContain} />
              {p.contains.length + p.mayContain.length > 0 && <Req k="allergen-badges" />}
              <p className="status">
                {p.recalled
                  ? <><span className="badge recall">Recalled · {p.batch}</span><Req k="recall-badge" /></>
                  : <><span className="badge ok">Deforestation-free</span><Req k="origin-badge" /></>}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
