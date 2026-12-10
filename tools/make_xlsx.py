import json, re, sys
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.worksheet.table import Table, TableStyleInfo

m = json.load(open(sys.argv[1])); out = sys.argv[2]
F = Font(name="Arial", size=10); FB = Font(name="Arial", size=10, bold=True, color="FFFFFF"); FT = Font(name="Arial", size=12, bold=True)
HEAD = PatternFill("solid", fgColor="5B3A29"); WRAP = Alignment(wrap_text=True, vertical="top")
thin = Side(style="thin", color="D0C4BC"); BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
COLS = [("Feature", 26), ("Identifier", 14), ("Summary", 48), ("Description", 80), ("Type", 15), ("Status", 10), ("Derived from", 22)]

def body(r):  # description without the 'Derived from' first line? keep full text for traceability
    return r["description"]

def fill_sheet(ws, feature, reqs, table_name):
    ws.append([c for c, _ in COLS])
    for i, (_, w) in enumerate(COLS, 1):
        ws.column_dimensions[ws.cell(1, i).column_letter].width = w
        c = ws.cell(1, i); c.font = FB; c.fill = HEAD; c.alignment = WRAP; c.border = BOX
    for r in reqs:
        ws.append([feature["title"], r["id"], r["summary"], body(r), r["type"], "Draft", ", ".join(r["derivedFrom"]) or "—"])
    for row in ws.iter_rows(min_row=2):
        for c in row: c.font = F; c.alignment = WRAP; c.border = BOX
    ws.freeze_panes = "A2"
    t = Table(displayName=table_name, ref=f"A1:G{len(reqs)+1}")
    t.tableStyleInfo = TableStyleInfo(name="TableStyleLight1", showRowStripes=True)
    ws.add_table(t)

feats = m["features"]
by = {f["key"]: [r for r in m["reqs"] if r["feature"] == f["key"]] for f in feats}
safe = lambda s: re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-")

# 1) one file per feature
for i, f in enumerate(feats, 1):
    wb = Workbook(); ws = wb.active; ws.title = "Requirements"
    fill_sheet(ws, f, by[f["key"]], "Requirements")
    wb.save(f"{out}/{i:02d}-{safe(f['title'])}.xlsx")

# 2) combined workbook
wb = Workbook(); g = wb.active; g.title = "Import guide"
g.column_dimensions["A"].width = 6; g.column_dimensions["B"].width = 44; g.column_dimensions["C"].width = 14; g.column_dimensions["D"].width = 34
g["A1"] = "CocoaTrace — requirements for Xaltriq, one feature at a time"; g["A1"].font = FT
g["A2"] = "Create the project and features first (see paste-into-xaltriq.md), then import each feature's sheet or file into that feature, in this order."; g["A2"].font = F
g.merge_cells("A2:D2"); g["A2"].alignment = WRAP; g.row_dimensions[2].height = 30
hdr = ["Step", "Feature in Xaltriq", "Requirements", "Sheet / file"]
for j, h in enumerate(hdr, 1):
    c = g.cell(4, j, h); c.font = FB; c.fill = HEAD; c.border = BOX
for i, f in enumerate(feats, 1):
    sheet = f"{i:02d} " + ({"vision": "Vision and stakeholders"}.get(f["key"], f["title"]))
    vals = [i, f["title"], len(by[f["key"]]), f"{i:02d}-{safe(f['title'])}.xlsx"]
    for j, v in enumerate(vals, 1):
        c = g.cell(4 + i, j, v); c.font = F; c.border = BOX
    ws = wb.create_sheet(sheet)
    fill_sheet(ws, f, by[f["key"]], f"F{i:02d}")
n = 4 + len(feats) + 1
g.cell(n, 2, "Total").font = Font(name="Arial", size=10, bold=True)
g.cell(n, 3, f"=SUM(C5:C{n-1})").font = Font(name="Arial", size=10, bold=True)
notes = ["Columns: Feature, Identifier, Summary, Description, Type, Status, Derived from.",
         "Map Summary, Description, Type and Status to Xaltriq's requirement fields. Identifier and Derived from are also inside the text, so traceability holds even if they are not imported.",
         "Type is Functional or Non-functional; choose the closest value if Xaltriq offers different types. Status: Draft.",
         "The two live-demo requirements (SYS-ORI-04, SW-ORI-05) are deliberately not included — enter them during the demo."]
for k, t in enumerate(notes):
    c = g.cell(n + 2 + k, 1, t); c.font = F; g.merge_cells(start_row=n+2+k, start_column=1, end_row=n+2+k, end_column=4); c.alignment = WRAP; g.row_dimensions[n+2+k].height = 30
wb.save(f"{out}/CocoaTrace-requirements-all-features.xlsx")
print("done")
