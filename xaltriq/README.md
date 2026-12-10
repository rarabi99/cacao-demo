# CocoaTrace — Xaltriq content

## What to paste, in order

Use `paste-into-xaltriq.md` (everything in one file), or the per-feature files in `export/`.

1. **Project** — title and description (`export/00-project.md`).
2. **Features 1–8** — title, tags, description. Paste descriptions as-is, including the ```` ```mermaid ```` fences.
3. **Requirements** — under their feature: Summary, Description, Type, Status = Draft.
   57 in total: 8 stakeholder needs (feature 1), 21 system and 28 software requirements.

`export/requirements.csv` has the same requirements (columns: Feature, Identifier, Summary, Description, Type, Status) in case Xaltriq can import them in bulk.
`export/trace-matrix.md` shows the chain: stakeholder need → system requirement → software requirements.

## Conventions

- Our ID starts every summary (`SYS-REC-01 …`), so traceability holds even if Xaltriq assigns its own identifiers.
- Every system and software requirement starts with `Derived from: <parent IDs>`.
- Type: `Functional` or `Non-functional` — no other requirement types were found in the existing Xaltriq projects; pick the closest dropdown value if Xaltriq offers different ones.

## Live demo change (do not enter in advance)

`live-change-paste.md` holds SYS-ORI-04 and SW-ORI-05 (cocoa origin share for blended bars). Enter them in feature 6 *Origin compliance* only during the "regulator" moment of the demo.

## Regenerating

Edit `source/*.yaml`, then from the repository root:

```bash
node tools/cli.mjs check
node tools/cli.mjs export
```

`check` refuses broken traces (unknown or misspelt IDs, duplicates, missing parents, uncovered needs); `export` refuses to export until `check` passes.
