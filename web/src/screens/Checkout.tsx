import { useState } from 'react';
import { api, ApiError, DESTINATIONS, type Cart, type ShippingQuote } from '../api';
import { euro } from '../format';
import { usePoll } from '../usePoll';
import { AllergenBadges } from '../components/AllergenBadges';
import { Req } from '../overlay/Overlay';

const removedText = (r: Cart['removed'][number]) =>
  r.reason === 'RECALLED_BATCH' ? `${r.name} was removed: batch ${r.detail} was recalled.` : `${r.name} was removed: its origin is no longer verified.`;

function refusal(e: unknown): string {
  if (!(e instanceof ApiError)) return 'Payment failed. Please try again.';
  switch (e.reason) {
    case 'RECALLED_BATCH': return `Batch ${e.detail} was recalled just now. It has been taken out of your cart.`;
    case 'ALLERGEN_ACK_REQUIRED': return `Please confirm the allergens: ${e.detail}.`;
    case 'HEAT_BLOCKED': return `Too hot to ship today (${e.detail}). Choose store pickup or another date.`;
    case 'ORIGIN_UNVERIFIED': return 'A bar lost its origin verification and cannot be sold.';
    default: return 'Something in the order is not valid.';
  }
}

export function Checkout({ session, onCartChange }: { session: string; onCartChange?: () => void }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [removed, setRemoved] = useState<Cart['removed']>([]);
  const [destination, setDestination] = useState<string>('Berlin');
  const [quote, setQuote] = useState<ShippingQuote | null>(null);
  const [pickup, setPickup] = useState(false);
  const [ack, setAck] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ orderNo: string; totalCents: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const loadCart = () => api.cart(session).then(c => {
    setCart(c);
    if (c.removed.length) { setRemoved(r => [...r, ...c.removed]); onCartChange?.(); }
  }, () => {});
  // Implements: SW-REC-04, SW-HEAT-04 — cart and quote refreshed every 3 s.
  usePoll(() => { void loadCart(); }, [session]);
  usePoll(() => { api.quote(destination).then(setQuote, () => {}); }, [destination]);

  if (done) return (
    <section className="checkout done">
      <h1>Thank you!</h1>
      <p>Order <strong>{done.orderNo}</strong> is confirmed. Total {euro(done.totalCents)} (simulated payment).</p>
      <a className="btn primary" href="#/">Back to the shop</a>
    </section>
  );
  if (!cart) return <section className="checkout" aria-busy="true" />;

  const declared = [...new Set(cart.items.flatMap(i => i.contains))].sort();
  const blocked = quote?.condition === 'blocked';
  const surcharge = !pickup && quote ? quote.surchargeCents : 0;
  const total = cart.totalCents + surcharge;
  const canPay = cart.items.length > 0 && !!quote && (!blocked || pickup) && declared.every(a => ack.includes(a)) && !busy;

  const change = async (fn: () => Promise<Cart>) => { try { setCart(await fn()); onCartChange?.(); } catch { void loadCart(); } };

  const pay = async () => {
    setBusy(true); setError(null);
    try {
      setDone(await api.placeOrder({ session, destination, pickup, allergenAck: declared.filter(a => ack.includes(a)) }));
      onCartChange?.();
    } catch (e) { setError(refusal(e)); void loadCart(); }
    finally { setBusy(false); }
  };

  return (
    <section className="checkout">
      <h1>Your cart <Req k="cart-lines" /></h1>
      {removed.map((r, i) => <p key={i} className="notice recall-notice">{removedText(r)} <Req k="removed-notice" /></p>)}
      {cart.items.length === 0 ? <p className="empty">Your cart is empty. <a href="#/">Browse bars</a></p> : (
        <ul className="lines">
          {cart.items.map(l => (
            <li key={l.productId} aria-label={l.name}>
              <div className="line-main">
                <strong>{l.name}</strong>
                <AllergenBadges contains={l.contains} mayContain={l.mayContain} />
              </div>
              <div className="qty">
                <button type="button" aria-label={`One less ${l.name}`} disabled={l.qty <= 1} onClick={() => change(() => api.setQty(session, l.productId, l.qty - 1))}>−</button>
                <span aria-label="quantity">{l.qty}</span>
                <button type="button" aria-label={`One more ${l.name}`} disabled={l.qty >= 20} onClick={() => change(() => api.setQty(session, l.productId, l.qty + 1))}>+</button>
              </div>
              <span className="line-total">{euro(l.qty * l.priceCents)}</span>
              <button type="button" className="remove" aria-label={`Remove ${l.name}`} onClick={() => change(() => api.removeItem(session, l.productId))}>✕</button>
            </li>
          ))}
        </ul>
      )}

      {cart.items.length > 0 && <>
        <div className="field">
          <label htmlFor="dest">Deliver to</label>
          <select id="dest" value={destination} onChange={e => { setDestination(e.target.value); setQuote(null); setPickup(false); }}>
            {DESTINATIONS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>

        {/* Implements: SW-HEAT-04 — shipping condition banner above the pay button. */}
        {quote && (<div className="banner-wrap">
          <div role="status" aria-label="Shipping" className={`banner ${quote.condition}`}>
            {quote.condition === 'standard' && <>Standard shipping · forecast {quote.tempC} °C</>}
            {quote.condition === 'insulated' && <>Insulated packaging · forecast {quote.tempC} °C · +{euro(quote.surchargeCents)}</>}
            {quote.condition === 'blocked' && <>Too hot to ship · forecast {quote.tempC} °C · choose store pickup or another date</>}
          </div>
          <Req k="heat-banner" />
        </div>)}
        {blocked && (
          <label className="check">
            <input type="checkbox" checked={pickup} onChange={e => setPickup(e.target.checked)} /> Collect by store pickup instead
            <Req k="pickup" />
          </label>
        )}

        {/* Implements: SW-ALG-03 — every declared allergen must be acknowledged. */}
        {declared.length > 0 && (
          <fieldset className="ack">
            <legend>Please confirm you have seen the allergens <Req k="allergen-ack" /></legend>
            {declared.map(a => (
              <label key={a} className="check">
                <input type="checkbox" checked={ack.includes(a)} onChange={e => setAck(x => e.target.checked ? [...x, a] : x.filter(y => y !== a))} /> This order contains {a}
              </label>
            ))}
          </fieldset>
        )}

        {error && <p className="notice warn" role="alert">{error}</p>}
        <button type="button" className="btn primary pay" disabled={!canPay} onClick={pay}>Pay {euro(total)}</button>
        <Req k="pay" />
        <p className="fineprint">Simulated payment — no card details are collected.</p>
      </>}
    </section>
  );
}
