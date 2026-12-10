import { useState } from 'react';
import { api, ApiError, type Product } from '../api';
import { euro, verifiedDate } from '../format';
import { usePoll } from '../usePoll';
import { BarArt } from '../components/BarArt';
import { Req } from '../overlay/Overlay';

export function ProductPage({ id, session, onCartChange }: { id: string; session: string; onCartChange?: () => void }) {
  const [p, setP] = useState<Product | null>(null);
  const [missing, setMissing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [regulator, setRegulator] = useState(false);

  usePoll(() => {
    api.product(id).then(setP, e => { if (e instanceof ApiError && e.status === 404) setMissing(true); });
    api.settings().then(s => setRegulator(s.regulatorRule), () => {});
  }, [id]);

  if (missing) return <section className="product"><p className="notice">This bar is not available.</p><a className="btn secondary" href="#/">Back to the shop</a></section>;
  if (!p) return <section className="product" aria-busy="true" />;

  const add = async () => {
    try { await api.addToCart(session, p.id, 1); setMsg('Added to cart'); onCartChange?.(); }
    catch (e) { setMsg(e instanceof ApiError && e.reason === 'RECALLED_BATCH' ? `Batch ${e.detail} was recalled — not for sale` : 'Could not add to cart'); }
  };

  return (
    <section className="product">
      <a className="back" href="#/">← All bars</a>
      <div className="product-layout">
        <div>
          <BarArt name={p.name} big />
        </div>
        <div className="product-info">
          <h1>{p.name}</h1>
          <p className="price big">{euro(p.priceCents)}</p>

          {/* Implements: SW-ALG-02 — static allergen panel, no collapse/close/hide control. */}
          <section className="allergen-panel" role="region" aria-label="Allergens">
            <h2>Allergens</h2>
            <Req k="allergen-panel" />
            <dl>
              <dt>Contains</dt><dd>{p.contains.length ? p.contains.join(', ') : 'none declared'}</dd>
              <dt>May contain</dt><dd>{p.mayContain.length ? p.mayContain.join(', ') : 'none declared'}</dd>
            </dl>
          </section>

          {/* Implements: SW-REC-01 — recalled: badge and no add-to-cart. */}
          {p.recalled
            ? <p><span className="badge recall large">Recalled · {p.batch}</span><Req k="recall-badge" /></p>
            : <button type="button" className="btn primary" onClick={add}>Add to cart</button>}
          {msg && <p className="notice" role="status">{msg}</p>}
        </div>
      </div>

      <section className="origin">
        <h2>Origin journey <Req k="origin-journey" /></h2>
        {/* Implements: SW-ORI-03 — farm → fermentation → factory → batch → your box. */}
        <ol className="journey" aria-label="Origin journey">
          {p.origin.steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
        {/* Implements: SW-ORI-05 — origin share bar, shown only while the regulator rule is on. */}
        {regulator && p.originShare && p.originShare.length > 1 && (
          <div className="share">
            <div className="share-bar" role="img" aria-label={`Cocoa origin share: ${p.originShare.map(s => `${s.country} ${s.percent}%`).join(', ')}`}>
              {p.originShare.map((s, i) => <span key={s.country} className={`seg s${i % 3}`} style={{ flexBasis: `${s.percent}%` }}>{s.country} {s.percent}%</span>)}
            </div>
            <Req k="origin-share" />
          </div>
        )}
        {/* Implements: SW-ORI-04 */}
        <p className="verified">Deforestation-free, verified {verifiedDate(p.origin.verifiedAt)}</p>
        <Req k="verified-date" />
      </section>
    </section>
  );
}
