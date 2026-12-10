import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, beforeEach } from 'vitest';
import { api, ApiError } from '../src/api';
import { OverlayProvider, useOverlay } from '../src/overlay/Overlay';
import { Presenter } from '../src/screens/Presenter';

vi.mock('../src/api', async (orig) => {
  const m = await orig<typeof import('../src/api')>();
  return { ...m, api: { ...m.api, presenter: { login: vi.fn(), state: vi.fn(), forecast: vi.fn(), recall: vi.fn(), regulator: vi.fn(), reset: vi.fn() } } };
});
const P = vi.mocked(api.presenter);
const state = { forecasts: [{ destination: 'Berlin', tempC: 18 }, { destination: 'Seville', tempC: 34 }],
  batches: [{ batch: 'B-2231', productId: 'gh', name: 'Ghana 72% dark', recalled: false }, { batch: 'B-2207', productId: 'ec', name: 'Ecuador 85% intense', recalled: true }],
  regulatorRule: false };
beforeEach(() => {
  sessionStorage.clear(); localStorage.clear();
  Object.values(P).forEach(f => f.mockReset());
  P.login.mockResolvedValue({ token: 'tok' });
  P.state.mockResolvedValue(state);
  P.forecast.mockResolvedValue({}); P.recall.mockResolvedValue({}); P.regulator.mockResolvedValue({}); P.reset.mockResolvedValue({});
});
function OverlayFlag() { return <output aria-label="overlay flag">{useOverlay().on ? 'on' : 'off'}</output>; }
const renderP = () => render(<OverlayProvider><Presenter /><OverlayFlag /></OverlayProvider>);

async function signIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Passcode'), 'cocoa-demo');
  await user.click(screen.getByRole('button', { name: 'Unlock' }));
  return screen.findByRole('heading', { name: 'Presenter panel' });
}

it('[SW-ARC-03] panel asks for the passcode and shows an error for a wrong one', async () => {
  const user = userEvent.setup();
  P.login.mockRejectedValueOnce(new ApiError(401, 'UNAUTHORIZED'));
  renderP();
  await user.type(screen.getByLabelText('Passcode'), 'nope');
  await user.click(screen.getByRole('button', { name: 'Unlock' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Wrong passcode');
  expect(screen.queryByRole('heading', { name: 'Presenter panel' })).toBeNull();
});

it('[SW-ARC-06] presenter sets a forecast and recalls a batch through the API', async () => {
  const user = userEvent.setup();
  renderP();
  await signIn(user);
  fireEvent.change(await screen.findByLabelText('Seville forecast'), { target: { value: '30' } });
  expect(P.forecast).toHaveBeenCalledWith('tok', 'Seville', 30);
  await user.click(screen.getByRole('switch', { name: /B-2231/ }));
  expect(P.recall).toHaveBeenCalledWith('tok', 'B-2231', true);
  await user.click(screen.getByRole('switch', { name: /B-2207/ }));
  expect(P.recall).toHaveBeenCalledWith('tok', 'B-2207', false);
});

it('[SW-ARC-04] presenter switches the requirement-ID overlay on', async () => {
  const user = userEvent.setup();
  renderP();
  await signIn(user);
  expect(screen.getByLabelText('overlay flag')).toHaveTextContent('off');
  await user.click(screen.getByRole('switch', { name: /Requirement-ID overlay/ }));
  expect(screen.getByLabelText('overlay flag')).toHaveTextContent('on');
});

it('[SW-ARC-07] reset and regulator controls call the API', async () => {
  const user = userEvent.setup();
  renderP();
  await signIn(user);
  await user.click(screen.getByRole('switch', { name: /Regulator rule/ }));
  expect(P.regulator).toHaveBeenCalledWith('tok', true);
  await user.click(screen.getByRole('button', { name: 'Reset demo data' }));
  expect(P.reset).toHaveBeenCalledWith('tok');
});

it('[SW-ARC-03] an expired token returns the panel to the passcode screen', async () => {
  const user = userEvent.setup();
  sessionStorage.setItem('ct-presenter', 'old');
  P.state.mockRejectedValue(new ApiError(401, 'UNAUTHORIZED'));
  renderP();
  expect(await screen.findByLabelText('Passcode')).toBeInTheDocument();
  expect(sessionStorage.getItem('ct-presenter')).toBeNull();
  void user;
});
