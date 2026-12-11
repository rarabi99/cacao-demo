"""Excel import files for Xaltriq test plans, test cases, steps, the v1.0 test cycle and the release.
Usage: python tools/make_test_xlsx.py xaltriq/export/tests.json xaltriq/excel/tests"""
import json, re, sys, os
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.worksheet.table import Table, TableStyleInfo

m = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
F = Font(name="Arial", size=10); FBOLD = Font(name="Arial", size=10, bold=True)
FH = Font(name="Arial", size=10, bold=True, color="FFFFFF"); FT = Font(name="Arial", size=12, bold=True)
HEAD = PatternFill("solid", fgColor="5B3A29"); WRAP = Alignment(wrap_text=True, vertical="top")
PASS = PatternFill("solid", fgColor="E7F2E6"); FAIL = PatternFill("solid", fgColor="FBE5E2")
thin = Side(style="thin", color="D0C4BC"); BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
safe = lambda s: re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-")
feat = {f["key"]: f for f in m["features"]}
fnum = {f["key"]: i for i, f in enumerate(m["features"], 1)}
plans = {p["id"]: p for p in m["plans"]}
cap = lambda t: t[:1].upper() + t[1:]
PRI = {"high": "High", "medium": "Medium", "low": "Low"}
tcount = [0]

def table(ws, cols, rows, fills=None):
    ws.append([c for c, _ in cols])
    for i, (_, w) in enumerate(cols, 1):
        c = ws.cell(1, i); c.font = FH; c.fill = HEAD; c.alignment = WRAP; c.border = BOX
        ws.column_dimensions[c.column_letter].width = w
    for r in rows: ws.append(r)
    for row in ws.iter_rows(min_row=2):
        for c in row: c.font = F; c.alignment = WRAP; c.border = BOX
    if fills:
        for ri, fill in fills.items():
            for c in ws[ri + 2]: c.fill = fill
    ws.freeze_panes = "A2"
    if rows:
        tcount[0] += 1
        t = Table(displayName=f"T{tcount[0]}", ref=f"A1:{ws.cell(1, len(cols)).column_letter}{len(rows) + 1}")
        t.tableStyleInfo = TableStyleInfo(name="TableStyleLight1", showRowStripes=not fills); ws.add_table(t)

PLAN_COLS = [("Feature", 26), ("Test plan ID", 16), ("Title", 40), ("Target", 30), ("Level", 12), ("Test cases", 11)]
CASE_COLS = [("Feature", 22), ("Test plan", 30), ("Test case ID", 20), ("Title", 46), ("Objective", 70), ("Priority", 10),
             ("Testing scope", 16), ("Main requirement", 16), ("Also verifies", 14), ("Automated test", 50), ("Status", 9)]
STEP_COLS = [("Test case ID", 20), ("Step", 6), ("Procedure", 60), ("Pass criteria", 50), ("Fail criteria", 46)]

def plan_rows(ps, cases):
    return [[feat[p["feature"]]["title"], p["id"], p["title"], p["target"], "System" if p["level"] == "SYS" else "Software",
             sum(1 for c in cases if c["plan"] == p["id"])] for p in ps]
def case_rows(cases):
    return [[feat[plans[c["plan"]]["feature"]]["title"], plans[c["plan"]]["title"], c["id"], cap(c["title"]), c["objective"],
             PRI[c["priority"]], c["scope"], c["mainReq"], ", ".join(c["alsoVerifies"]) or "—", f'{c["file"]} › {c["name"]}', "Draft"] for c in cases]
def step_rows(cases):
    return [[c["id"], i, s["procedure"], s["pass"], s["fail"]] for c in cases for i, s in enumerate(c["steps"], 1)]

def write_set(path, cases, guide=None):
    ps = [p for p in m["plans"] if any(c["plan"] == p["id"] for c in cases)]
    wb = Workbook(); first = wb.active
    if guide: guide(first); ws = wb.create_sheet("Test plans")
    else: ws = first; ws.title = "Test plans"
    table(ws, PLAN_COLS, plan_rows(ps, cases))
    table(wb.create_sheet("Test cases"), CASE_COLS, case_rows(cases))
    table(wb.create_sheet("Steps"), STEP_COLS, step_rows(cases))
    wb.save(path)

base = [c for c in m["cases"] if not c["live"]]; live = [c for c in m["cases"] if c["live"]]
files = []
for f in m["features"]:
    cs = [c for c in base if plans[c["plan"]]["feature"] == f["key"]]
    if not cs: continue
    name = f'{fnum[f["key"]]:02d}-{safe(f["title"])}-tests.xlsx'
    write_set(os.path.join(out, name), cs); files.append((f, name, cs))

def guide(g):
    g.title = "Import guide"
    for col, w in zip("ABCDE", (6, 30, 12, 12, 40)): g.column_dimensions[col].width = w
    g["A1"] = "CocoaTrace — test plans and test cases for Xaltriq"; g["A1"].font = FT
    lines = ["Import per feature, after its requirements exist: first the test plans, then the test cases (each with its main requirement), then the steps.",
             "Sheets: Test plans · Test cases · Steps (one row per step; Test case ID links them). The same content is split per feature in the NN-…-tests.xlsx files.",
             "Every test case is one automated test; 'Automated test' names the file and test, so results map back by name. Status: Draft; testing scope: Requirement level.",
             "The regulator change (SYS-ORI-04, SW-ORI-05) is in CocoaTrace-live-change-tests.xlsx — import it during the live demo.",
             "Results for the v1.0 test cycle and the release are in CocoaTrace-cycle-v1.0-and-release.xlsx."]
    for i, t in enumerate(lines, 2):
        c = g.cell(i, 1, t); c.font = F; c.alignment = WRAP; g.merge_cells(start_row=i, start_column=1, end_row=i, end_column=5); g.row_dimensions[i].height = 28
    r0 = len(lines) + 3
    for j, h in enumerate(["Step", "Feature in Xaltriq", "Test plans", "Test cases", "File"], 1):
        c = g.cell(r0, j, h); c.font = FH; c.fill = HEAD; c.border = BOX
    for i, (f, name, cs) in enumerate(files, 1):
        vals = [i, f["title"], len({c["plan"] for c in cs}), len(cs), name]
        for j, v in enumerate(vals, 1): c = g.cell(r0 + i, j, v); c.font = F; c.border = BOX
    n = r0 + len(files) + 1
    g.cell(n, 2, "Total").font = FBOLD
    for col in "CD": g[f"{col}{n}"] = f"=SUM({col}{r0 + 1}:{col}{n - 1})"; g[f"{col}{n}"].font = FBOLD

write_set(os.path.join(out, "CocoaTrace-tests-all-features.xlsx"), base, guide)
write_set(os.path.join(out, "CocoaTrace-live-change-tests.xlsx"), live)

# ---- test cycle v1.0 and release ----
STATUS = {"passed": "Passed", "failed": "Failed", "skipped": "Not run"}
when = m["executedAt"][:10]
wb = Workbook(); rel = wb.active; rel.title = "Release 1.0"
cyc = wb.create_sheet("Test cycle v1.0")
rows, fills = [], {}
for c in base:
    for r in c["results"]:
        run = "Automated, Node 22" if r["run"] == "unit" else f'Automated, {r["run"]} (Chromium)'
        rows.append([c["id"], cap(c["title"]), c["mainReq"], plans[c["plan"]]["title"], run, STATUS[r["status"]], round(r["time"], 3), when, m["runUrl"]])
        fills[len(rows) - 1] = PASS if r["status"] == "passed" else FAIL
table(cyc, [("Test case ID", 20), ("Title", 46), ("Main requirement", 16), ("Test plan", 30), ("Execution", 30),
            ("Result", 10), ("Duration (s)", 11), ("Executed on", 12), ("Evidence", 52)], rows, fills)
ncyc = len(rows) + 1

cov = wb.create_sheet("Coverage")
crow, cfill = [], {}
for q in [q for q in m["reqs"] if not q["live"]]:
    cs = [c for c in base if c["mainReq"] == q["id"] or q["id"] in c["alsoVerifies"]]
    ok = all(r["status"] == "passed" for c in cs for r in c["results"]) and cs
    crow.append([q["id"], q["summary"], feat[q["feature"]]["title"], len(cs), ", ".join(c["id"] for c in cs), "Passed" if ok else "Not passed"])
    cfill[len(crow) - 1] = PASS if ok else FAIL
table(cov, [("Requirement", 14), ("Summary", 56), ("Feature", 24), ("Test cases", 10), ("Test case IDs", 60), ("Result", 11)], crow, cfill)
ncov = len(crow) + 1

for col, w in zip("AB", (34, 70)): rel.column_dimensions[col].width = w
rel["A1"] = "Release CocoaTrace 1.0"; rel["A1"].font = FT
items = [
    ("Release name", "CocoaTrace 1.0"),
    ("Version", "1.0"),
    ("Scope", "Features 02–08: shop core, allergen safety, heat-safe shipping, batch recall, origin compliance, system and software architecture. The regulator change is not in scope (built, switched off)."),
    ("Source revision", "main branch of github.com/rarabi99/cacao-demo at the evidence run"),
    ("Test cycle", "Test cycle v1.0 (automated: API, screen and iPad landscape/portrait system tests)"),
    ("Executed on", when),
    ("Evidence", m["runUrl"]),
    ("Requirements in scope", f"=COUNTA(Coverage!A2:A{ncov})"),
    ("Requirements passed", f'=COUNTIF(Coverage!F2:F{ncov},"Passed")'),
    ("Test cases", len(base)),
    ("Executions", f"=COUNTA('Test cycle v1.0'!A2:A{ncyc})"),
    ("Executions passed", f"=COUNTIF('Test cycle v1.0'!F2:F{ncyc},\"Passed\")"),
    ("Executions failed", f"=COUNTIF('Test cycle v1.0'!F2:F{ncyc},\"Failed\")"),
    ("Pass rate", "=IFERROR(B14/B13,0)"),
    ("Release decision", '=IF(AND(B11=B10,B15=0),"Ready for release","Not ready")'),
]
for i, (k, v) in enumerate(items, 3):
    a = rel.cell(i, 1, k); a.font = FBOLD; a.border = BOX; a.alignment = WRAP
    b = rel.cell(i, 2, v); b.font = F; b.border = BOX; b.alignment = WRAP
rel["B16"].number_format = "0.0%"
rel.cell(len(items) + 4, 1, "Figures are formulas over the Coverage and Test cycle sheets; Excel calculates them on opening.").font = Font(name="Arial", size=9, italic=True)
wb.save(os.path.join(out, "CocoaTrace-cycle-v1.0-and-release.xlsx"))
print(f"{len(files)} feature files, {len(base)} cases (+{len(live)} live), {ncyc - 1} executions, {ncov - 1} requirements in coverage")
