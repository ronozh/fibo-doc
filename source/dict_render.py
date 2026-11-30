"""Render tables from the FIBO attribute dictionary (fibo-dictionary/) into tutorial pages.

Fragments use placeholders such as {{dict:shared}}, {{dict:fi:tier1}} or {{dict:values:day_count_convention}}.
The data are loaded once with fibo-dictionary/build_dictionary.py, so the tutorial and the dictionary files
always show the same keys, FIBO labels and maturity levels.
"""
import html, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DICT_DIR = os.path.join(os.path.dirname(HERE), "fibo-dictionary")
sys.path.insert(0, DICT_DIR)
sys.dont_write_bytecode = True
import build_dictionary as bd  # noqa: E402

_cache = {}

H = {
    "en": dict(asset="Asset class", domains="FIBO domains", onts="Ontologies", coverage="Coverage", covers="What FIBO covers",
               gaps="Main gaps", domain="Domain", prod="Production", dev="Development", key="Key", meaning="Meaning",
               type="Type", values="Values / format", tier="Tier", used="Used in", fibo="FIBO concept", match="Match",
               why="Why this tier", flat="Flattenability", cond="Condition", sub="Sub-type", fibo_classes="FIBO classes",
               value="Value", n_onts="%d ontologies", nonfibo="NON_FIBO",
               name="Name", holds="What it holds", stored="How it is stored"),
    "zh": dict(asset="资产类别", domains="FIBO 领域", onts="本体", coverage="覆盖程度", covers="FIBO 覆盖的内容",
               gaps="主要缺口", domain="领域", prod="正式版（Production）", dev="开发版（Development）", key="键", meaning="含义",
               type="类型", values="取值 / 格式", tier="层级", used="适用资产类别", fibo="FIBO 概念", match="匹配",
               why="归入该层的理由", flat="可扁平化程度", cond="条件", sub="子类型", fibo_classes="FIBO 类",
               value="取值", n_onts="%d 个本体", nonfibo="NON_FIBO",
               name="名称", holds="内容", stored="存储方式"),
}


def data(errors):
    if "d" not in _cache:
        b = bd.Build()
        _cache["d"] = b.load()
        errors.extend("fibo-dictionary: " + e for e in b.errors)
    return _cache["d"]


def e(s):
    return html.escape(s or "", quote=True)


def mat(m):
    return '<span class="mat mat-%s">%s</span>' % (m.lower(), m)


def refs(rs, lang):
    if not rs:
        return mat("NON_FIBO")
    return "<br>".join('<a href="%s" rel="noopener">%s</a> %s' % (e(r["iri"]), e(r["label"]), mat(r["maturity"])) for r in rs)


def table(head, rows, cls="dict", caption=""):
    cap = "<caption>%s</caption>" % caption if caption else ""
    out = ['<table class="%s">%s<thead><tr>' % (cls, cap) + "".join("<th>%s</th>" % h for h in head) + "</tr></thead><tbody>"]
    for r in rows:
        out.append("<tr>" + "".join(c if c.startswith("<td") else "<td>%s</td>" % c for c in r) + "</tr>")
    out.append("</tbody></table>")
    return "".join(out)


def code(s):
    return "<code>%s</code>" % e(s)


def values_or_format(k):
    if k["values"]:
        return " ".join(code(v["code"]) for v in k["values"])
    return e(k["unit_or_format"])


def find_key(d, name):
    if name in d["shared"]:
        return d["shared"][name]
    for a in d["assets"].values():
        for k in a["keys"]:
            if k["attr_key"] == name:
                return k
    return None


def view(spec, lang, errors):
    d = data(errors)
    h = H[lang]
    parts = spec.split(":")
    if parts == ["landscape"]:
        rows = []
        for a in d["landscape"]:
            onts = '<details><summary>%s</summary>%s</details>' % (
                h["n_onts"] % len(a["ontologies"]),
                "<br>".join("%s %s" % (code(bd.short(o["iri"]).replace("fibo:", "")), mat(o["maturity"])) for o in a["ontologies"]))
            rows.append([e(a["name"]), e(a["domains"]), onts + " " + e(a["maturity"]), '<span class="cov cov-%s">%s</span>' % (a["coverage"], a["coverage"]),
                         e(a["coverage_note"]), e(a["gaps"])])
        return table([h["asset"], h["domains"], h["onts"], h["coverage"], h["covers"], h["gaps"]], rows)
    if parts == ["domains"]:
        rows = [[code(dm), str(v["PROD"]), str(v["DEV"])] for dm, v in sorted(d["stats"]["domains"].items())]
        return table([h["domain"], h["prod"], h["dev"]], rows, "dict narrow")
    if parts == ["shared"]:
        rows = [[code(k["attr_key"]), e(k["definition"]), e(k["data_type"]), values_or_format(k), k["tier"],
                 e(" ".join(k["asset_classes"].split())), refs(k["fibo"], lang), e(k["fibo_match"])] for k in d["shared"].values()]
        return table([h["key"], h["meaning"], h["type"], h["values"], h["tier"], h["used"], h["fibo"], h["match"]], rows)
    if len(parts) == 2 and parts[0] == "values":
        k = find_key(d, parts[1])
        if not k or not k["values"]:
            errors.append("dict placeholder: no values for key %s" % parts[1])
            return ""
        return table([h["value"], h["meaning"], h["fibo"]], [[code(v["code"]), e(v["meaning"]), refs(v["fibo"], lang)] for v in k["values"]], "dict narrow",
                     code(k["attr_key"]) + " &middot; " + e(k["label"]))
    if len(parts) == 2 and parts[0].upper() in d["assets"]:
        a = d["assets"][parts[0].upper()]
        if parts[1] == "subtypes":
            return table([h["sub"], h["meaning"], h["fibo_classes"]], [[code(v["code"]), e(v["meaning"]), refs(v["fibo"], lang)] for v in a["sub_type_values"]])
        if parts[1] in ("tier1", "tier2", "tier3"):
            t = parts[1][-1]
            ks = [k for k in a["keys"] if k["tier"] == t]
            rows = [[code(k["attr_key"]), e(k["definition"]), e(k["data_type"]), values_or_format(k), e(k["flattenability"]),
                     refs(k["fibo"], lang), e(k["fibo_match"]), e(k.get("justification", ""))] for k in ks]
            return table([h["key"], h["meaning"], h["type"], h["values"], h["flat"], h["fibo"], h["match"], h["why"]], rows)
        if parts[1] in ("repeating", "relationships", "excluded"):
            return table([h["name"], h["holds"], h["stored"], h["fibo"]],
                         [[code(x["name"]) if parts[1] != "excluded" else e(x["name"]), e(x["holds"]), e(x["stored"]), refs(x["fibo"], lang)] for x in a["outside"][parts[1]]])
        if parts[1] in ("matrix", "matrix1", "matrix23"):
            tiers = {"matrix": "123", "matrix1": "1", "matrix23": "23"}[parts[1]]
            ks = [k for k in a["keys"] if k["tier"] in tiers]
            rows = []
            for k in ks:
                cells = ['<td class="mx mx-%s">%s</td>' % ({"-": "na"}.get(k["matrix"][s], k["matrix"][s]), k["matrix"][s]) for s in a["sub_types"]]
                rows.append([code(k["attr_key"])] + ([k["tier"]] if len(tiers) > 1 else []) + cells + [e(k.get("condition", ""))])
            return table([h["key"]] + ([h["tier"]] if len(tiers) > 1 else []) + [code(s) for s in a["sub_types"]] + [h["cond"]], rows, "dict matrix")
    errors.append("unknown dict placeholder {{dict:%s}}" % spec)
    return ""


def render(text, lang, errors):
    return re.sub(r"\{\{dict:([a-z0-9_:-]+)\}\}", lambda m: view(m.group(1), lang, errors), text)
