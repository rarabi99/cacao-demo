# CocoaTrace — EIS (Xaltriq) traceability demo

CocoaTrace is a tablet-first chocolate shop that traces every bar from farm to box. It exists to demonstrate EIS: the whole development life cycle — stakeholder needs, system and software requirements, architecture, code and tests — traced end to end in Xaltriq.

*CocoaTrace traces chocolate from farm to box. EIS traces CocoaTrace from idea to tested code.*

## What's here

| Path | Contents |
|---|---|
| `docs/specs/` | Product and demo design |
| `docs/superpowers/plans/` | Implementation plans per phase |
| `xaltriq/source/` | Requirement source of truth (YAML): project, 8 features, 57 requirements |
| `xaltriq/export/` | Paste-ready Markdown per feature, CSV, trace matrix |
| `xaltriq/excel/` | Excel import files, one per feature |
| `xaltriq/trace-view/` | Interactive traceability explorer |
| `xaltriq/source/tests-*.yaml` | Test case steps, one entry per automated test |
| `xaltriq/excel/tests/` | Test plans, test cases, steps, v1.0 test cycle and release for Xaltriq |
| `xaltriq/test-environment.md` | Test environment guide (demo data, presenter controls, API) |
| `api/`, `web/`, `e2e/` | Web app: Express API, React tablet app, iPad system tests |
| `tools/` | Trace checker, exporters, Excel and explorer generators |

## Rules the app enforces

| Rule | Behaviour | Industry story |
|---|---|---|
| Allergen safety | Allergens always shown; acknowledgement at checkout | Safety warnings (medical, automotive) |
| Heat-safe shipping | Insulated above 25 °C (+€3.50), blocked above 32 °C | Cold chain (logistics, pharma) |
| Batch recall | Recalled batch unsellable within 5 s | Product recall (pharma, manufacturing) |
| Origin compliance | Only deforestation-free verified bars listed | Supply-chain compliance (ESG, EUDR) |

## Working with the requirements

```bash
npm --prefix tools install
node tools/cli.mjs check     # trace rules: no broken or missing links
node tools/cli.mjs export    # paste-ready files in xaltriq/export
node tools/cli.mjs view      # rebuild xaltriq/trace-view/index.html
node tools/cli.mjs tests     # test cases + cycle data from the JUnit results
python tools/make_test_xlsx.py xaltriq/export/tests.json xaltriq/excel/tests
npm --prefix tools test
```

## Status

- Phase 1 — Xaltriq content: done
- Phase 2 — Web app (React tablet UI, Express API, SQLite): done
- Phase 3 — Test plans, cycles and releases in Xaltriq: import files ready
- Phase 4 — SBOM / dependency security scan in Xaltriq
