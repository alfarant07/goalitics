# Regenerates client/src/data/seed.js from server/db/data.sql: npm run gen:seed
import re, sys, json, ast

sql = open(sys.argv[1]).read()
out = ["// Generated from server/db/data.sql by scripts/gen-seed.py (npm run gen:seed). Do not edit by hand. Passwords omitted on purpose.\n"]
for table, cols, body in re.findall(r"INSERT INTO (\w+) \(([^)]*)\) VALUES(.*?);", sql, re.S):
    cols = [c.strip() for c in cols.split(",")]
    rows = []
    for tup in re.findall(r"\(([^()]*)\)", body):
        vals = ast.literal_eval("(" + tup + ",)")
        row = {c: v for c, v in zip(cols, vals) if c != "password"}
        rows.append(row)
    lines = ",\n".join("  " + json.dumps(r, ensure_ascii=False) for r in rows)
    out.append(f"export const {table} = [\n{lines},\n]\n")
print("\n".join(out), end="")
