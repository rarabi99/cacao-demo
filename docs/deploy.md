# Deploying CocoaTrace for the tablet demo

CocoaTrace runs as one web service: the API serves the tablet app at the same address.
Demo data is held in memory, so every restart (and the presenter's **Reset demo data** button)
returns to the baseline: Seville 34 °C, batch B-2207 recalled, empty carts.

## Run it locally

```bash
npm ci
npm run build
PRESENTER_PASSCODE=choose-one npm start
```

Open http://localhost:3000. On a tablet on the same Wi-Fi, use your computer's address instead of
`localhost`.

## Host it on Render (free plan)

1. Sign in at render.com with GitHub and choose **New → Blueprint**.
2. Pick the `rarabi99/cacao-demo` repository. Render reads `render.yaml`.
3. When asked for `PRESENTER_PASSCODE`, enter the passcode the presenter will type on the tablet.
4. Create the service. When the deploy is live, open its `…onrender.com` address on the tablet.

The free plan sleeps after about 15 minutes without visitors; the first visit after that takes
about a minute. Open the address a few minutes before the demo.

## Before each demo

1. Open the shop on the tablet and add it to the home screen for full-screen use.
2. Tap ⚙, enter the passcode, tap **Reset demo data**.
3. Switch on **Requirement-ID overlay** when you want to show traceability on the screen.
4. Keep **Regulator rule** off until the live change.

## Tests

| Command | What it runs | Results |
|---|---|---|
| `npm test` | API and screen tests, requirement tools | `api/results/junit.xml`, `web/results/junit.xml` |
| `npm run test:e2e` | System tests on iPad landscape and portrait | `e2e/results/junit.xml` |

Every test name starts with the requirement ID it verifies, e.g. `[SYS-REC-01]`, so results can be
imported into Xaltriq test cycles. `E2E_BROWSER=webkit npm run test:e2e` runs them in Safari's
engine (needs an unlocked desktop session on macOS).
