import { createContext, useContext, useState, type ReactNode } from 'react';
import { OVERLAY_IDS, type ReqKey } from './ids';

const KEY = 'ct-overlay';
const Ctx = createContext<{ on: boolean; setOn: (v: boolean) => void }>({ on: false, setOn: () => {} });

// Implements: SW-ARC-04 — overlay state, off by default, kept on this tablet only.
export function OverlayProvider({ children, initial }: { children: ReactNode; initial?: boolean }) {
  const [on, setOnState] = useState<boolean>(initial ?? localStorage.getItem(KEY) === '1');
  const setOn = (v: boolean) => { setOnState(v); if (v) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); };
  return <Ctx.Provider value={{ on, setOn }}>{children}</Ctx.Provider>;
}

export const useOverlay = () => useContext(Ctx);

/** Requirement-ID chips for one mapped element; renders nothing while the overlay is off. */
export function Req({ k }: { k: ReqKey }) {
  const { on } = useOverlay();
  if (!on) return null;
  return (
    <span className="req-chips" data-req={k}>
      {OVERLAY_IDS[k].map(id => <span key={id} className="req-chip" data-testid="req-chip">{id}</span>)}
    </span>
  );
}
