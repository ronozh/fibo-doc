#!/usr/bin/env python3
"""Build the FIBO-derived attribute dictionary from data/*.ini and the parsed FIBO extract.

  python3 fibo-dictionary/build_dictionary.py

Inputs
  data/landscape.ini, data/shared_keys.ini, data/<prefix>_keys.ini   master data (edit these)
  templates/*.md                                                     narrative with {{placeholders}}
  fibo_extract/raw/*.csv                                             output of fibo_extract/extract.py

Outputs (generated, do not edit)
  00_fibo_landscape.md, 01_shared_keys.md/.csv, <prefix>_dictionary.md/.csv/.json

Every IRI in the data files must exist in the parsed ontology; FIBO labels and maturity are taken
from the extract, never typed by hand. The build fails on any unknown IRI or inconsistent entry.
The same loader is used by the tutorial build (source/build.py) to render tables in Part E.
"""
import configparser, csv, html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "fibo_extract", "raw")
PREFIX = {"fibo:": "https://spec.edmcouncil.org/fibo/ontology/",
          "cmns:": "https://www.omg.org/spec/Commons/",
          "lcc:": "https://www.omg.org/spec/LCC/"}
FIBO_TAG = "master_2026Q3"
FIBO_COMMIT = "2d73435a4419b66b7c9f44cb9763e35fe8ac7890"
ASSET_FILES = [("FI", "fi"), ("IRD", "ird"), ("FX", "fx"), ("EQ", "eq"), ("CRD", "crd"), ("CMD", "cmd")]
CSV_COLUMNS = ["attr_key", "label", "definition", "data_type", "unit_or_format", "allowed_values", "flattenability", "tier",
               "scope", "applies_to_sub_types", "condition", "change_frequency", "platform_use", "promote_to_column",
               "fibo_concept", "fibo_maturity", "fibo_match", "source", "notes"]
ENUMS = {
    "data_type": {"text", "numeric", "int", "date", "bool"},
    "flattenability": {"FLAT", "FLAT_ENUM", "REPEATING", "RELATIONSHIP", "NOT_REFERENCE"},
    "change_frequency": {"STATIC", "SLOWLY_CHANGING"},
    "platform_use": {"ID_RESOLUTION", "CLASSIFICATION_SCOPE", "QUALITY_CHECK", "DISPLAY_SEARCH", "PUBLISHING"},
    "promote_to_column": {"yes", "no"},
    "fibo_match": {"EXACT", "NEAREST", "NONE"},
    "tier": {"1", "2", "3"},
}
ASSET_CODES = ["FI", "IRD", "FX", "EQ", "CMD", "CRD", "MDC"]
SHARED_FIELDS = ["label", "definition", "data_type", "unit_or_format", "flattenability", "change_frequency", "platform_use",
                 "promote_to_column", "fibo", "fibo_match", "source", "notes", "values"]


class Build:
    def __init__(self):
        self.errors = []
        self.onto = {}
        self.entity = {}
        self._load_extract()

    # ------------------------------------------------------------------ extract
    def _load_extract(self):
        def rows(n):
            p = os.path.join(RAW, n)
            if not os.path.exists(p):
                sys.exit("missing %s: run fibo_extract/fetch.sh and fibo_extract/extract.py first" % p)
            with open(p, encoding="utf-8") as fh:
                return list(csv.DictReader(fh))
        for r in rows("ontologies.csv"):
            self.onto[r["ontology_iri"]] = r
        for kind, name in (("class", "classes.csv"), ("property", "properties.csv"), ("individual", "individuals.csv")):
            for r in rows(name):
                self.entity.setdefault(r["iri"], dict(kind=kind, label=r["label"], maturity=r["maturity"], ontology=r["ontology"],
                                                      definition=r.get("definition", ""), deprecated=r.get("deprecated", "")))
        for iri, r in self.onto.items():
            self.entity.setdefault(iri, dict(kind="ontology", label=r["label"] or iri, maturity=r["maturity"], ontology=iri,
                                             definition="", deprecated=""))

    def iri(self, token, where):
        for p, full in PREFIX.items():
            if token.startswith(p):
                token = full + token[len(p):]
                break
        if token not in self.entity:
            self.errors.append("%s: IRI not found in parsed ontology: %s" % (where, token))
            return None
        e = self.entity[token]
        if e["deprecated"]:
            self.errors.append("%s: IRI is deprecated in FIBO: %s" % (where, token))
        return dict(iri=token, label=e["label"], maturity=e["maturity"] or "PROD", kind=e["kind"])

    def iris(self, text, where):
        out = []
        for tok in (text or "").split():
            if tok == "-":
                continue
            r = self.iri(tok, where)
            if r:
                out.append(r)
        return out

    # ------------------------------------------------------------------ ini
    @staticmethod
    def ini(path):
        cp = configparser.ConfigParser(interpolation=None, comment_prefixes=("#",), inline_comment_prefixes=None)
        cp.optionxform = str
        with open(path, encoding="utf-8") as fh:
            cp.read_file(fh)
        return cp

    def values(self, text, where):
        out = []
        for line in (text or "").strip().splitlines():
            parts = [p.strip() for p in line.split("|")]
            if len(parts) != 3:
                self.errors.append("%s: bad values line: %s" % (where, line))
                continue
            code, meaning, refs = parts
            if not re.fullmatch(r"[A-Z][A-Z0-9_]*", code):
                self.errors.append("%s: value %s is not UPPER_SNAKE_CASE" % (where, code))
            out.append(dict(code=code, meaning=meaning, fibo=self.iris(refs, "%s.%s" % (where, code))))
        return out

    def check_fields(self, k, where):
        if not re.fullmatch(r"[a-z][a-z0-9_]*", k["attr_key"]):
            self.errors.append("%s: key is not snake_case" % where)
        for f in ("label", "definition", "data_type", "unit_or_format", "flattenability", "tier", "change_frequency",
                  "platform_use", "promote_to_column", "fibo_match"):
            if not k.get(f):
                self.errors.append("%s: missing %s" % (where, f))
        for f, allowed in ENUMS.items():
            vals = k.get(f, "").split() if f == "platform_use" else [k.get(f, "")]
            for v in vals:
                if v and v not in allowed:
                    self.errors.append("%s: %s=%s not in %s" % (where, f, v, sorted(allowed)))
        if "Example" not in k.get("definition", ""):
            self.errors.append("%s: definition has no example value" % where)
        if k["flattenability"] == "FLAT_ENUM" and not k["values"] and k["attr_key"] != "sub_type" and not k.get("values_from"):
            self.errors.append("%s: FLAT_ENUM without values" % where)
        if k["fibo_match"] == "NONE" and k["fibo"]:
            self.errors.append("%s: fibo_match NONE but FIBO IRIs given" % where)
        if k["fibo_match"] != "NONE" and not k["fibo"]:
            self.errors.append("%s: fibo_match %s but no FIBO IRI" % (where, k["fibo_match"]))
        if k["fibo_match"] != "EXACT" and not k.get("source"):
            self.errors.append("%s: fibo_match %s needs a source" % (where, k["fibo_match"]))

    @staticmethod
    def maturity(refs):
        if not refs:
            return "NON_FIBO"
        return "DEV" if any(r["maturity"] == "DEV" for r in refs) else "PROD"

    def key_from_section(self, name, sec, where):
        k = dict(attr_key=name)
        for f in SHARED_FIELDS + ["tier", "asset_classes", "values_from"]:
            k[f] = sec.get(f, "").strip()
        k["fibo"] = self.iris(k["fibo"], where)
        k["values"] = self.values(k["values"], where)
        return k

    # ------------------------------------------------------------------ loaders
    def landscape(self):
        cp = self.ini(os.path.join(HERE, "data", "landscape.ini"))
        out = []
        for code in ASSET_CODES:
            if code not in cp:
                self.errors.append("landscape: missing %s" % code)
                continue
            s = cp[code]
            onts = self.iris(s.get("ontologies", ""), "landscape.%s" % code)
            for o in onts:
                if o["kind"] != "ontology":
                    self.errors.append("landscape.%s: %s is not an ontology IRI" % (code, o["iri"]))
            prod = sum(1 for o in onts if o["maturity"] == "PROD")
            dev = len(onts) - prod
            if s.get("coverage") not in ("strong", "partial", "thin"):
                self.errors.append("landscape.%s: coverage must be strong / partial / thin" % code)
            out.append(dict(code=code, name=s["name"], scope=s["scope"], domains=s["domains"], ontologies=onts,
                            maturity="PROD" if not dev else ("DEV" if not prod else "PROD + DEV (%d of %d DEV)" % (dev, len(onts))),
                            coverage=s["coverage"], coverage_note=s["coverage_note"], gaps=s["gaps"]))
        return out

    def shared(self):
        cp = self.ini(os.path.join(HERE, "data", "shared_keys.ini"))
        keys = {}
        for name in cp.sections():
            where = "shared.%s" % name
            k = self.key_from_section(name, cp[name], where)
            k["scope"] = "SHARED"
            for a in k["asset_classes"].split():
                if a not in ASSET_CODES:
                    self.errors.append("%s: unknown asset class %s" % (where, a))
            self.check_fields(k, where)
            keys[name] = k
        return keys

    def asset(self, code, prefix, shared, known):
        cp = self.ini(os.path.join(HERE, "data", "%s_keys.ini" % prefix))
        meta = cp["_meta"]
        subs = meta["sub_types"].split()
        sub_values = self.values(meta.get("sub_type_values", ""), "%s._meta" % prefix)
        if [v["code"] for v in sub_values] != subs:
            self.errors.append("%s: sub_type_values must list exactly the sub_types in order" % prefix)
        keys = []
        for name in cp.sections():
            if name.startswith("_"):
                continue
            sec = cp[name]
            where = "%s.%s" % (prefix, name)
            if sec.get("use_shared", "no") == "yes":
                if name not in shared:
                    self.errors.append("%s: use_shared but not in shared_keys.ini" % where)
                    continue
                k = dict(shared[name])
                if code not in k["asset_classes"].split():
                    self.errors.append("%s: %s not listed in the shared key's asset_classes" % (where, code))
                k["notes"] = " ".join(x for x in (k.get("notes", ""), sec.get("fi_notes", sec.get("asset_notes", "")).strip()) if x)
                k["scope"] = "SHARED"
                if name == "sub_type":
                    k["values"] = sub_values
            else:
                if name in shared:
                    self.errors.append("%s: key already defined in shared_keys.ini; use use_shared = yes" % where)
                if name in known and known[name]["scope"] != code:
                    self.errors.append("%s: key already defined by %s; move it to shared_keys.ini" % (where, known[name]["scope"]))
                k = self.key_from_section(name, sec, where)
                k["scope"] = code
            k["tier"] = sec.get("tier", k.get("tier", "")).strip()
            k["condition"] = sec.get("condition", "").strip()
            k["justification"] = sec.get("justification", "").strip()
            k["checkpoint"] = sec.get("checkpoint", "").strip()
            cells = sec.get("matrix", "").split()
            if len(cells) != len(subs) or any(c not in ("R", "O", "C", "-") for c in cells):
                self.errors.append("%s: matrix must have %d cells of R/O/C/-" % (where, len(subs)))
                cells = (cells + ["-"] * len(subs))[:len(subs)]
            k["matrix"] = dict(zip(subs, cells))
            if "C" in cells and not k["condition"]:
                self.errors.append("%s: conditional cells but no condition" % where)
            if not k["justification"]:
                self.errors.append("%s: key needs a one-line justification of its tier" % where)
            if k.get("values_from"):
                src = shared.get(k["values_from"]) or known.get(k["values_from"]) or next((x for x in keys if x["attr_key"] == k["values_from"]), None)
                if not src:
                    self.errors.append("%s: values_from unknown key %s" % (where, k["values_from"]))
                else:
                    k["values"] = src["values"]
            self.check_fields(k, where)
            keys.append(k)
        outside = {}
        for part in ("repeating", "relationships", "excluded"):
            items = []
            for line in cp["_" + part].get("items", "").strip().splitlines() if ("_" + part) in cp else []:
                bits = [x.strip() for x in line.split("|")]
                if len(bits) != 4:
                    self.errors.append("%s._%s: bad line: %s" % (prefix, part, line))
                    continue
                items.append(dict(name=bits[0], holds=bits[1], stored=bits[2], fibo=self.iris(bits[3], "%s._%s.%s" % (prefix, part, bits[0]))))
            outside[part] = items
        md = {f[3:]: meta.get(f, "").strip() for f in ("md_intro", "md_subtypes", "md_dimensions", "md_gaps")}
        return dict(code=code, prefix=prefix, name=meta["name"], sub_types=subs, sub_type_values=sub_values, keys=keys, outside=outside, md=md)

    def load(self):
        data = dict(landscape=self.landscape(), shared=self.shared(), assets={})
        known = {}
        for code, prefix in ASSET_FILES:
            data["assets"][code] = self.asset(code, prefix, data["shared"], known)
            for k in data["assets"][code]["keys"]:
                if k["scope"] != "SHARED":
                    known[k["attr_key"]] = k
        data["stats"] = self.stats()
        return data

    def stats(self):
        dom = {}
        for iri, r in self.onto.items():
            if r["source"] != "FIBO" or not r["maturity"]:
                continue
            d = iri.split("/ontology/")[1].split("/")[0]
            dom.setdefault(d, {"PROD": 0, "DEV": 0})[r["maturity"]] += 1
        kinds = {}
        for e in self.entity.values():
            kinds[e["kind"]] = kinds.get(e["kind"], 0) + 1
        return dict(domains=dom, kinds=kinds, ontologies=len(self.onto))


# ---------------------------------------------------------------------- rendering helpers
def concept_text(refs):
    return "; ".join("%s <%s>" % (r["label"], r["iri"]) for r in refs)


def csv_row(k):
    if k["scope"] == "SHARED" and "matrix" not in k:
        applies = "|".join(k["asset_classes"].split())
    else:
        applies = "|".join(s for s, c in k.get("matrix", {}).items() if c != "-")
    return dict(attr_key=k["attr_key"], label=k["label"], definition=k["definition"], data_type=k["data_type"],
                unit_or_format=k["unit_or_format"], allowed_values="|".join(v["code"] for v in k["values"]),
                flattenability=k["flattenability"], tier=k["tier"], scope=k["scope"], applies_to_sub_types=applies,
                condition=k.get("condition", ""), change_frequency=k["change_frequency"], platform_use="|".join(k["platform_use"].split()),
                promote_to_column=k["promote_to_column"], fibo_concept=concept_text(k["fibo"]),
                fibo_maturity=Build.maturity(k["fibo"]), fibo_match=k["fibo_match"], source=k.get("source", ""), notes=k.get("notes", ""))


def short(iri):
    for p, full in PREFIX.items():
        if iri.startswith(full):
            return p + iri[len(full):]
    return iri


def md_escape(s):
    return (s or "").replace("|", "\\|").replace("\n", " ")


def md_table(head, rows):
    out = ["| " + " | ".join(head) + " |", "|" + "|".join("---" for _ in head) + "|"]
    for r in rows:
        out.append("| " + " | ".join(md_escape(str(c)) for c in r) + " |")
    return "\n".join(out)


def md_refs(refs):
    if not refs:
        return "NON_FIBO"
    return "<br>".join("[%s](%s) (%s)" % (r["label"], r["iri"], r["maturity"]) for r in refs)


def write_csv(path, keys):
    with open(path, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=CSV_COLUMNS)
        w.writeheader()
        for k in keys:
            w.writerow(csv_row(k))


def fill(template, mapping):
    def rep(m):
        name = m.group(1)
        if name not in mapping:
            raise KeyError("unknown placeholder {{%s}}" % name)
        return mapping[name]
    return re.sub(r"\{\{([A-Z0-9_]+)\}\}", rep, template)


def provenance():
    return "Generated by `build_dictionary.py` from `data/*.ini` and FIBO `%s` (commit `%s`). Do not edit by hand." % (FIBO_TAG, FIBO_COMMIT[:12])


# ---------------------------------------------------------------------- markdown sections
def landscape_tables(data):
    rows = []
    for a in data["landscape"]:
        onts = "<br>".join("`%s` (%s)" % (short(o["iri"]).replace("fibo:", ""), o["maturity"]) for o in a["ontologies"])
        rows.append([a["name"], a["domains"], onts, a["maturity"], a["coverage"], a["coverage_note"], a["gaps"]])
    main = md_table(["Asset class", "Domains", "Ontologies", "Maturity", "Coverage", "What FIBO covers", "Gaps"], rows)
    st = data["stats"]
    drows = [[d, v["PROD"], v["DEV"]] for d, v in sorted(st["domains"].items())]
    dom = md_table(["Domain", "Production ontologies", "Development ontologies"], drows)
    return main, dom


def key_table(keys, with_just=True):
    rows = []
    for k in keys:
        vals = ", ".join("`%s`" % v["code"] for v in k["values"]) or k["unit_or_format"]
        r = ["`%s`" % k["attr_key"], k["label"], k["definition"], k["data_type"], vals, k["flattenability"], k["scope"],
             md_refs(k["fibo"]), k["fibo_match"]]
        if with_just:
            r.append(k.get("justification", ""))
        rows.append(r)
    head = ["Key", "Label", "Definition", "Type", "Values / format", "Flattenability", "Scope", "FIBO concept", "Match"]
    return md_table(head + (["Why this tier"] if with_just else []), rows)


def matrix_table(asset, keys):
    head = ["Key"] + asset["sub_types"] + ["Condition"]
    rows = [["`%s`" % k["attr_key"]] + [k["matrix"][s] for s in asset["sub_types"]] + [k.get("condition", "")] for k in keys]
    return md_table(head, rows)


def values_section(keys):
    out = []
    for k in keys:
        if not k["values"]:
            continue
        out.append("**`%s`**\n" % k["attr_key"])
        out.append(md_table(["Value", "Meaning", "FIBO"], [["`%s`" % v["code"], v["meaning"], md_refs(v["fibo"])] for v in k["values"]]))
        out.append("")
    return "\n".join(out)


def subtype_table(asset):
    return md_table(["Sub-type", "Meaning", "FIBO classes"], [["`%s`" % v["code"], v["meaning"], md_refs(v["fibo"])] for v in asset["sub_type_values"]])


def main():
    b = Build()
    data = b.load()
    if b.errors:
        for e in b.errors:
            print("ERROR", e)
        sys.exit(1)
    tpl = lambda n: open(os.path.join(HERE, "templates", n), encoding="utf-8").read()

    land, dom = landscape_tables(data)
    st = data["stats"]
    with open(os.path.join(HERE, "00_fibo_landscape.md"), "w", encoding="utf-8") as fh:
        fh.write(fill(tpl("00_fibo_landscape.md"), dict(
            PROVENANCE=provenance(), LANDSCAPE_TABLE=land, DOMAIN_TABLE=dom,
            N_ONTOLOGIES=str(st["ontologies"]), N_CLASSES=str(st["kinds"].get("class", 0)),
            N_PROPERTIES=str(st["kinds"].get("property", 0)), N_INDIVIDUALS=str(st["kinds"].get("individual", 0)))))

    shared = list(data["shared"].values())
    write_csv(os.path.join(HERE, "01_shared_keys.csv"), shared)
    with open(os.path.join(HERE, "01_shared_keys.md"), "w", encoding="utf-8") as fh:
        rows = [["`%s`" % k["attr_key"], k["label"], k["definition"], k["data_type"], k["unit_or_format"], k["flattenability"], k["tier"],
                 " ".join(k["asset_classes"].split()), k["change_frequency"], k["platform_use"], k["promote_to_column"], md_refs(k["fibo"]),
                 k["fibo_match"]] for k in shared]
        fh.write(fill(tpl("01_shared_keys.md"), dict(
            PROVENANCE=provenance(), N_SHARED=str(len(shared)),
            SHARED_TABLE=md_table(["Key", "Label", "Definition", "Type", "Format", "Flattenability", "Default tier", "Asset classes",
                                   "Change", "Platform use", "Column", "FIBO concept", "Match"], rows),
            SHARED_VALUES=values_section(shared),
            SHARED_NOTES=md_table(["Key", "Notes", "Non-FIBO source"], [["`%s`" % k["attr_key"], k.get("notes", ""), k.get("source", "")] for k in shared if k.get("notes") or k.get("source")]))))

    for code, asset in data["assets"].items():
        p = asset["prefix"]
        keys = asset["keys"]
        write_csv(os.path.join(HERE, "%s_dictionary.csv" % p), keys)
        js = dict(asset_class=code, name=asset["name"], generated_from=dict(fibo_tag=FIBO_TAG, fibo_commit=FIBO_COMMIT),
                  sub_types=[dict(code=v["code"], meaning=v["meaning"], fibo=v["fibo"]) for v in asset["sub_type_values"]],
                  keys=[dict(csv_row(k), matrix=k["matrix"], justification=k.get("justification", ""), checkpoint=k.get("checkpoint", ""),
                             allowed_values=k["values"], fibo=k["fibo"]) for k in keys],
                  outside_flat_object=asset["outside"])
        with open(os.path.join(HERE, "%s_dictionary.json" % p), "w", encoding="utf-8") as fh:
            json.dump(js, fh, indent=2, ensure_ascii=False)
            fh.write("\n")
        t1 = [k for k in keys if k["tier"] == "1"]
        t2 = [k for k in keys if k["tier"] == "2"]
        t3 = [k for k in keys if k["tier"] == "3"]
        own = lambda ks: [k for k in ks if k["scope"] != "SHARED" and k["values"] and not k.get("values_from")]
        outside = lambda part: md_table(["Name", "What it holds", "How it is stored", "FIBO concept"],
                                        [[x["name"], x["holds"], x["stored"], md_refs(x["fibo"])] for x in asset["outside"][part]])
        tname = "%s_dictionary.md" % p if os.path.exists(os.path.join(HERE, "templates", "%s_dictionary.md" % p)) else "asset_dictionary.md"
        with open(os.path.join(HERE, "%s_dictionary.md" % p), "w", encoding="utf-8") as fh:
            fh.write(fill(tpl(tname), dict(
                ASSET_NAME=asset["name"], ASSET_CODE=code, MD_INTRO=asset["md"].get("intro", ""), MD_SUBTYPES=asset["md"].get("subtypes", ""),
                MD_DIMENSIONS=asset["md"].get("dimensions", ""), MD_GAPS=asset["md"].get("gaps", ""),
                PROVENANCE=provenance(), SUBTYPES=subtype_table(asset), N_TIER1=str(len(t1)),
                TIER1_TABLE=key_table(t1), TIER1_MATRIX=matrix_table(asset, t1),
                TIER1_VALUES=values_section([k for k in t1 if k["scope"] != "SHARED" or k["attr_key"] == "sub_type"]),
                TIER1_NOTES=md_table(["Key", "Notes", "Non-FIBO source"], [["`%s`" % k["attr_key"], k.get("notes", ""), k.get("source", "")] for k in t1 if k.get("notes") or k.get("source")]),
                N_TIER2=str(len(t2)), N_TIER3=str(len(t3)), TIER2_TABLE=key_table(t2), TIER3_TABLE=key_table(t3),
                TIER23_MATRIX=matrix_table(asset, t2 + t3), TIER23_VALUES=values_section(own(t2 + t3)),
                TIER23_NOTES=md_table(["Key", "Notes", "Non-FIBO source"], [["`%s`" % k["attr_key"], k.get("notes", ""), k.get("source", "")] for k in t2 + t3 if k.get("notes") or k.get("source")]),
                REPEATING=outside("repeating"), RELATIONSHIPS=outside("relationships"), EXCLUDED=outside("excluded"))))
    n = sum(len(a["keys"]) for a in data["assets"].values())
    print("dictionary: %d shared keys, %d asset-class key rows, all IRIs resolved" % (len(shared), n))


if __name__ == "__main__":
    main()
