#!/usr/bin/env python3
"""Extract FIBO (and the OMG Commons ontologies it imports) into flat CSV files.

Reproducible input
  FIBO     https://github.com/edmcouncil/fibo  tag master_2026Q3
           (commit 2d73435a4419b66b7c9f44cb9763e35fe8ac7890, 2026-10-15)
  Commons  https://www.omg.org/spec/Commons/<Module>/  (RDF/XML, fetched 2026-11-29)
  LCC      https://www.omg.org/spec/LCC/Countries/{CountryRepresentation,ISO3166-1-CountryCodes}/

Usage
  ./fetch.sh                          # clones FIBO and downloads Commons into src/
  python3 -I extract.py               # writes raw/*.csv
Requires: rdflib (pip install rdflib)

Output (raw/)
  ontologies.csv    one row per ontology: IRI, file, label, maturity
  classes.csv       one row per named OWL class
  properties.csv    one row per object / datatype / annotation property used in the domain model
  individuals.csv   one row per named individual (controlled vocabularies, reference data)
  restrictions.csv  one row per class restriction (subClassOf / equivalentClass)
  subclass.csv      direct named subClassOf edges

Excluded
  etc/ (tooling), EXMP/ (example individuals) and FBC/FunctionalEntities/MarketsIndividuals.rdf
  (a snapshot of the ISO 10383 MIC registry); none of them defines concepts used by the dictionary.

Maturity
  FIBO ontologies carry fibo-fnd-utl-av:hasMaturityLevel:
    Release -> PROD, Provisional / Informative -> DEV.
  OMG Commons and LCC (Languages, Countries and Codes) are adopted OMG standards imported by
  FIBO Production -> PROD (source COMMONS / LCC).
"""
import csv, glob, os, sys
from collections import defaultdict
from rdflib import Graph, RDF, RDFS, OWL, URIRef, BNode, Literal, Namespace
from rdflib.collection import Collection

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "src")
OUT = os.path.join(HERE, "raw")
SKOS = Namespace("http://www.w3.org/2004/02/skos/core#")
CMNS_AV = Namespace("https://www.omg.org/spec/Commons/AnnotationVocabulary/")
FIBO_AV = Namespace("https://spec.edmcouncil.org/fibo/ontology/FND/Utilities/AnnotationVocabulary/")
SKIP_DIRS = ("/etc/", "/.git/", "/EXMP/")
# Registry snapshots that list named market participants; not needed for an attribute dictionary.
SKIP_FILES = ("MarketsIndividuals.rdf",)

NOTE_PROPS = [CMNS_AV.explanatoryNote, CMNS_AV.usageNote, SKOS.editorialNote, SKOS.scopeNote, SKOS.example, CMNS_AV.synonym, CMNS_AV.abbreviation]


def files():
    out = []
    for f in sorted(glob.glob(os.path.join(SRC, "fibo", "**", "*.rdf"), recursive=True)):
        if any(d in f for d in SKIP_DIRS) or os.path.basename(f) in SKIP_FILES:
            continue
        out.append(("FIBO", f))
    for f in sorted(glob.glob(os.path.join(SRC, "commons", "*.rdf"))):
        out.append(("COMMONS", f))
    for f in sorted(glob.glob(os.path.join(SRC, "lcc", "*.rdf"))):
        out.append(("LCC", f))
    return out


def lit(g, s, p):
    vals = [str(o) for o in g.objects(s, p) if isinstance(o, Literal) and (o.language in (None, "en"))]
    return " || ".join(sorted(set(v.strip() for v in vals)))


def main():
    os.makedirs(OUT, exist_ok=True)
    g = Graph()
    onto_rows = []
    onto_maturity = {}   # ontology namespace -> (maturity, source)
    for src, f in files():
        fg = Graph()
        fg.parse(f, format="xml")
        g += fg
        for o in fg.subjects(RDF.type, OWL.Ontology):
            lvl = ""
            for v in fg.objects(o, FIBO_AV.hasMaturityLevel):
                lvl = str(v).rsplit("/", 1)[-1]
            if src in ("COMMONS", "LCC"):
                mat = "PROD"
            else:
                mat = {"Release": "PROD", "Provisional": "DEV", "Informative": "DEV"}.get(lvl, "")
            ver = ",".join(str(v) for v in fg.objects(o, OWL.versionIRI))
            onto_maturity[str(o)] = (mat, src, lvl or ("OMG" if src != "FIBO" else ""))
            onto_rows.append([str(o), os.path.relpath(f, SRC), lit(fg, o, RDFS.label), src, lvl, mat, ver])

    def onto_of(iri):
        ns = iri.rsplit("/", 1)[0] + "/"
        if ns in onto_maturity:
            return ns
        return ""

    def mat_of(iri):
        o = onto_of(iri)
        return onto_maturity[o] if o else ("", "", "")

    def label(x):
        if isinstance(x, BNode):
            return "_:anon"
        l = lit(g, x, RDFS.label)
        return l or str(x).rsplit("/", 1)[-1]

    def defn(x):
        return lit(g, x, SKOS.definition)

    def notes(x):
        parts = []
        for p in NOTE_PROPS:
            v = lit(g, x, p)
            if v:
                parts.append("%s: %s" % (str(p).rsplit("/", 1)[-1].rsplit("#", 1)[-1], v))
        return " | ".join(parts)

    def write(name, header, rows):
        with open(os.path.join(OUT, name), "w", newline="", encoding="utf-8") as fh:
            w = csv.writer(fh)
            w.writerow(header)
            for r in sorted(rows):
                w.writerow(r)
        print("%-18s %6d rows" % (name, len(rows)))

    def deprecated(x):
        return "true" if (x, OWL.deprecated, Literal(True)) in g or any(str(v).lower() == "true" for v in g.objects(x, OWL.deprecated)) else ""

    write("ontologies.csv", ["ontology_iri", "file", "label", "source", "maturity_level", "maturity", "version_iri"], onto_rows)

    classes = [c for c in set(g.subjects(RDF.type, OWL.Class)) if isinstance(c, URIRef) and onto_of(str(c))]
    rows = []
    for c in classes:
        m = mat_of(str(c))
        supers = sorted(label(s) for s in g.objects(c, RDFS.subClassOf) if isinstance(s, URIRef))
        rows.append([str(c), label(c), defn(c), notes(c), "; ".join(supers), onto_of(str(c)), m[1], m[0], deprecated(c)])
    write("classes.csv", ["iri", "label", "definition", "notes", "superclasses", "ontology", "source", "maturity", "deprecated"], rows)

    rows = []
    for kind, t in (("object", OWL.ObjectProperty), ("datatype", OWL.DatatypeProperty), ("annotation", OWL.AnnotationProperty)):
        for p in set(g.subjects(RDF.type, t)):
            if not isinstance(p, URIRef) or not onto_of(str(p)):
                continue
            m = mat_of(str(p))
            dom = "; ".join(sorted(label(x) for x in g.objects(p, RDFS.domain)))
            rng = "; ".join(sorted(label(x) if isinstance(x, BNode) else (label(x) if onto_of(str(x)) else str(x).rsplit("#", 1)[-1]) for x in g.objects(p, RDFS.range)))
            sup = "; ".join(sorted(label(x) for x in g.objects(p, RDFS.subPropertyOf)))
            inv = "; ".join(sorted(label(x) for x in g.objects(p, OWL.inverseOf)))
            rows.append([str(p), kind, label(p), defn(p), notes(p), dom, rng, sup, inv, onto_of(str(p)), m[1], m[0], deprecated(p)])
    write("properties.csv", ["iri", "kind", "label", "definition", "notes", "domain", "range", "superproperties", "inverse_of", "ontology", "source", "maturity", "deprecated"], rows)

    rows = []
    for i in set(g.subjects(RDF.type, OWL.NamedIndividual)):
        if not isinstance(i, URIRef) or not onto_of(str(i)):
            continue
        m = mat_of(str(i))
        types = "; ".join(sorted(label(t) for t in g.objects(i, RDF.type) if t != OWL.NamedIndividual and isinstance(t, URIRef)))
        type_iris = "; ".join(sorted(str(t) for t in g.objects(i, RDF.type) if t != OWL.NamedIndividual and isinstance(t, URIRef)))
        rows.append([str(i), label(i), types, type_iris, defn(i), notes(i), onto_of(str(i)), m[1], m[0]])
    write("individuals.csv", ["iri", "label", "types", "type_iris", "definition", "notes", "ontology", "source", "maturity"], rows)

    # Restrictions: walk subClassOf / equivalentClass, including intersections.
    def restr_rows(c, node, via, out):
        if isinstance(node, BNode):
            if (node, RDF.type, OWL.Restriction) in g:
                p = g.value(node, OWL.onProperty)
                for kind in ("someValuesFrom", "allValuesFrom", "hasValue", "qualifiedCardinality", "minQualifiedCardinality",
                             "maxQualifiedCardinality", "cardinality", "minCardinality", "maxCardinality"):
                    v = g.value(node, getattr(OWL, kind))
                    if v is None:
                        continue
                    filler = g.value(node, OWL.onClass) or g.value(node, OWL.onDataRange)
                    if kind in ("someValuesFrom", "allValuesFrom", "hasValue"):
                        filler, card = v, ""
                    else:
                        card = str(v)
                    fl = "" if filler is None else (describe(filler))
                    fi = "" if filler is None or isinstance(filler, BNode) else str(filler)
                    out.append([str(c), label(c), via, str(p), label(p), kind, card, fi, fl])
            for lst_p in (OWL.intersectionOf, OWL.unionOf):
                lst = g.value(node, lst_p)
                if lst is not None:
                    for item in Collection(g, lst):
                        restr_rows(c, item, via, out)

    def describe(x):
        if isinstance(x, URIRef):
            return label(x) if onto_of(str(x)) else str(x).rsplit("#", 1)[-1]
        if isinstance(x, Literal):
            return str(x)
        for lst_p, word in ((OWL.unionOf, " or "), (OWL.intersectionOf, " and ")):
            lst = g.value(x, lst_p)
            if lst is not None:
                return "(" + word.join(describe(i) for i in Collection(g, lst)) + ")"
        lst = g.value(x, OWL.oneOf)
        if lst is not None:
            return "{" + ", ".join(describe(i) for i in Collection(g, lst)) + "}"
        if (x, RDF.type, OWL.Restriction) in g:
            p = g.value(x, OWL.onProperty)
            return "[%s ...]" % label(p)
        return "_:anon"

    rows = []
    for c in classes:
        for s in g.objects(c, RDFS.subClassOf):
            restr_rows(c, s, "subClassOf", rows)
        for s in g.objects(c, OWL.equivalentClass):
            restr_rows(c, s, "equivalentClass", rows)
    write("restrictions.csv", ["class_iri", "class_label", "via", "property_iri", "property_label", "kind", "cardinality", "filler_iri", "filler"], rows)

    rows = []
    for c in classes:
        for s in g.objects(c, RDFS.subClassOf):
            if isinstance(s, URIRef):
                rows.append([str(c), label(c), str(s), label(s)])
    write("subclass.csv", ["class_iri", "class_label", "super_iri", "super_label"], rows)


if __name__ == "__main__":
    main()
