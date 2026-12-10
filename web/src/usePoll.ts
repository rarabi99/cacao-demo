import { useEffect, useRef } from 'react';

export const POLL_MS = 3000;

// Implements: SW-REC-04 — refresh at least every 3 s while the page is visible.
export function usePoll(fn: () => void, deps: unknown[], ms = POLL_MS): void {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    ref.current();
    const id = setInterval(() => { if (document.visibilityState !== 'hidden') ref.current(); }, ms);
    const onVisible = () => { if (document.visibilityState === 'visible') ref.current(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVisible); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
