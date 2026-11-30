#!/usr/bin/env python3
"""Query helper: python3 -I q.py "<class label>" ...  -> definition + own and inherited restrictions."""
import csv, os, sys
from collections import defaultdict
RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), "raw")
L = lambda n: list(csv.DictReader(open(os.path.join(RAW, n), encoding="utf-8")))
cls = {r["iri"]: r for r in L("classes.csv")}
bylab = defaultdict(list)
for i, r in cls.items(): bylab[r["label"].lower()].append(i)
sup = defaultdict(set)
for r in L("subclass.csv"): sup[r["class_iri"]].add(r["super_iri"])
res = defaultdict(list)
for r in L("restrictions.csv"): res[r["class_iri"]].append(r)
def anc(c, out):
    for s in sup[c]:
        if s not in out: out.append(s); anc(s, out)
    return out
OWN = "--own" in sys.argv
for name in [a for a in sys.argv[1:] if a != "--own"]:
    for c in bylab.get(name.lower(), []) or ([name] if name in cls else []):
        r = cls[c]
        print("=== %s  %s [%s]" % (r["label"], c, r["maturity"]))
        print("def:", r["definition"]); 
        if r["notes"]: print("notes:", r["notes"][:700])
        for a in ([c] if OWN else [c] + anc(c, [])):
            for x in res[a]:
                print("  %-34s %-28s %-22s %s %s" % (("own" if a == c else cls.get(a, {}).get("label", a))[:34], x["property_label"][:28], x["kind"], x["cardinality"], x["filler"][:90]))
