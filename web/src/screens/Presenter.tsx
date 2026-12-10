import { useState, type FormEvent } from 'react';
import { api, ApiError, type PresenterState } from '../api';
import { usePoll } from '../usePoll';
import { useOverlay, Req } from '../overlay/Overlay';

const KEY = 'ct-presenter';

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => onChange(!checked)}>
      <span className="switch-track"><span className="switch-dot" /></span>
      <span>{label}</span>
    </button>
  );
}

// Implements: SW-ARC-06 — presenter controls via SWA-PRESENTER-API; SW-ARC-03 — passcode first.
export function Presenter() {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(KEY));
  const [state, setState] = useState<PresenterState | null>(null);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const overlay = useOverlay();

  const signOut = () => { sessionStorage.removeItem(KEY); setToken(null); setState(null); };
  const guard = async (fn: () => Promise<unknown>) => {
    try { await fn(); } catch (e) { if (e instanceof ApiError && e.status === 401) signOut(); else setNote('That did not work. Try again.'); }
  };
  const reload = () => token ? guard(async () => setState(await api.presenter.state(token))) : Promise.resolve();
  usePoll(() => { void reload(); }, [token]);

  const unlock = async (e: FormEvent) => {
    e.preventDefault(); setError(null);
    try {
      const { token: t } = await api.presenter.login(passcode);
      sessionStorage.setItem(KEY, t); setToken(t); setPasscode('');
    } catch { setError('Wrong passcode'); }
  };

  if (!token) return (
    <section className="presenter">
      <form className="login" onSubmit={unlock}>
        <h1>Presenter</h1>
        <label htmlFor="pc">Passcode</label>
        <input id="pc" type="password" autoComplete="off" value={passcode} onChange={e => setPasscode(e.target.value)} />
        {error && <p className="notice warn" role="alert">{error}</p>}
        <button className="btn primary" type="submit">Unlock</button>
      </form>
    </section>
  );

  const act = (fn: () => Promise<unknown>, msg: string) => guard(async () => { await fn(); setNote(msg); await reload(); });

  return (
    <section className="presenter">
      <h1>Presenter panel <Req k="presenter" /></h1>
      {note && <p className="notice" role="status">{note}</p>}

      <div className="panel">
        <h2>Show on screen</h2>
        <Switch label="Requirement-ID overlay" checked={overlay.on} onChange={overlay.setOn} />
        <Switch label="Regulator rule: origin share for blends" checked={!!state?.regulatorRule}
          onChange={v => act(() => api.presenter.regulator(token, v), v ? 'Regulator rule on' : 'Regulator rule off')} />
      </div>

      <div className="panel">
        <h2>Forecast for the next delivery date</h2>
        {state?.forecasts.map(f => (
          <div key={f.destination} className="slider">
            <label htmlFor={`f-${f.destination}`}>{f.destination}</label>
            <input id={`f-${f.destination}`} aria-label={`${f.destination} forecast`} type="range" min={10} max={40} step={1} value={f.tempC}
              onChange={e => {
                const t = Number(e.target.value);
                setState(s => s && { ...s, forecasts: s.forecasts.map(x => x.destination === f.destination ? { ...x, tempC: t } : x) });
                void guard(() => api.presenter.forecast(token, f.destination, t));
              }} />
            <output className={f.tempC > 32 ? 'temp hot' : f.tempC > 25 ? 'temp warm' : 'temp'}>{f.tempC} °C</output>
          </div>
        ))}
      </div>

      <div className="panel">
        <h2>Batch recall</h2>
        {state?.batches.map(b => (
          <Switch key={b.batch} label={`Recall ${b.batch} · ${b.name}`} checked={b.recalled}
            onChange={v => act(() => api.presenter.recall(token, b.batch, v), v ? `${b.batch} recalled` : `${b.batch} released`)} />
        ))}
      </div>

      <div className="panel row">
        <button type="button" className="btn secondary" onClick={() => act(() => api.presenter.reset(token), 'Demo data reset')}>Reset demo data</button>
        <button type="button" className="btn secondary" onClick={signOut}>Lock panel</button>
        <a className="btn primary" href="#/">Open the shop</a>
      </div>
    </section>
  );
}
