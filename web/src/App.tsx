import { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { tabletSession } from './session';
import { usePoll } from './usePoll';
import { Catalog } from './screens/Catalog';
import { ProductPage } from './screens/Product';
import { Checkout } from './screens/Checkout';
import { Presenter } from './screens/Presenter';
import { OverlayProvider } from './overlay/Overlay';

function useHash(): string {
  const [hash, setHash] = useState(location.hash || '#/');
  useEffect(() => {
    const on = () => { setHash(location.hash || '#/'); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

export function App() {
  const session = useMemo(tabletSession, []);
  const hash = useHash();
  const [count, setCount] = useState(0);
  const refreshCount = () => api.cart(session).then(c => setCount(c.items.reduce((s, i) => s + i.qty, 0)), () => {});
  usePoll(() => { void refreshCount(); }, [session, hash]);

  const product = /^#\/p\/([\w-]+)$/.exec(hash)?.[1];
  let page;
  if (product) page = <ProductPage id={product} session={session} onCartChange={refreshCount} />;
  else if (hash === '#/presenter') page = <Presenter />;
  else if (hash === '#/cart') page = <Checkout session={session} onCartChange={refreshCount} />;
  else page = <Catalog />;

  return (
    <OverlayProvider>
    <div className="app">
      <header className="top">
        <a href="#/" className="brand">Cocoa<span>Trace</span></a>
        <nav>
          <a href="#/presenter" className="presenter-link" aria-label="Presenter">⚙</a>
          <a href="#/cart" className="cart-link" aria-label={`Cart, ${count} items`}>Cart <span className="count">{count}</span></a>
        </nav>
      </header>
      <main>{page}</main>
    </div>
    </OverlayProvider>
  );
}
