# FIBO landscape for instrument reference data

{{PROVENANCE}}

This document explains how FIBO (the Financial Industry Business Ontology) is organised and which parts of it describe each asset class a market data platform prices. It is the map used to build the attribute dictionaries in this folder.

## 1. What FIBO is

FIBO is an open ontology of financial concepts published by the EDM Council under the MIT licence. It is written in OWL (the W3C Web Ontology Language) and describes:

- **classes**, the kinds of things that exist (a bond, a floating rate note, a day-count convention);
- **properties**, the relationships and data values those things have (a bond *has maturity date*, a debt instrument *is issued by* an issuer);
- **restrictions**, rules on a class ("every bond has some coupon payment terms", "a callable bond has a call feature");
- **individuals**, named members of a class that act as controlled vocabularies (the nine day-count conventions, ISO 4217 currencies, 529 interest rate benchmarks).

FIBO models what a contract *is* and what its legal terms are. It is not a database schema, a vendor field list or a market data model. Turning FIBO into a flat key-value dictionary therefore takes judgement: each key records the FIBO concept it comes from and whether the match is exact.

The release used here contains {{N_ONTOLOGIES}} ontologies with {{N_CLASSES}} classes, {{N_PROPERTIES}} properties and {{N_INDIVIDUALS}} individuals, including the OMG Commons and LCC ontologies FIBO imports. Example individuals and a snapshot of the ISO 10383 market identifier registry are excluded because no dictionary key uses them.

## 2. How FIBO is organised

FIBO has three levels: **domains**, then **modules**, then **ontologies**. Each ontology is one file and one namespace. Its IRI (the web address that names it) shows where it sits:

```
https://spec.edmcouncil.org/fibo/ontology/SEC/Debt/Bonds/FloatingRateNote
                                          |   |    |     |
                                          |   |    |     class (or property, or individual)
                                          |   |    ontology
                                          |   module
                                          domain
```

| Domain | Name | What it holds for a market data platform |
|---|---|---|
| FND | Foundations | Dates and schedules, business-day conventions, currencies and amounts, parties and roles, agreements |
| BE | Business Entities | Legal entities, LEIs, government entities, supranationals |
| FBC | Financial Business and Commerce | Financial instruments in general, debt terms (interest, principal, day count), guaranties, credit ratings and events, settlement, markets and business centres |
| SEC | Securities | Securities identification (ISIN, CUSIP, FIGI, CFI), issuance, listings, debt securities (bonds, money market, pool-backed), equities, funds |
| DER | Derivatives | Swaps and legs, options, futures and forwards, rate, currency, commodity, credit and equity derivatives |
| IND | Indices and Indicators | Reference interest rates and benchmarks, FX rates, economic indicators (CPI), market indices |
| MD | Market Data | Time-varying data: yields, spreads, durations, pool factors, Greeks, settlement prices, trading statuses |
| LOAN | Loans | Loan products and mortgages (used here only for the collateral behind securitised products) |
| BP, CAE, ACTUS | Business process, corporate actions and events, ACTUS mapping | Not needed for instrument reference keys |

Ontologies per domain in this release:

{{DOMAIN_TABLE}}

## 3. Maturity: Production and Development

Every FIBO ontology declares a maturity level:

- **Release**: published as FIBO Production. Stable, tested, recommended for use. Marked **PROD** in the dictionaries.
- **Provisional** and **Informative**: published only in FIBO Development. Useful but still subject to change. Marked **DEV**.

The rule for the dictionaries is: prefer Production content, use Development content only where Production has nothing, and always flag it. Maturity is read from each ontology's header by `fibo_extract/extract.py`, never typed by hand, so the PROD / DEV marks in every table come from the source. The OMG Commons and LCC ontologies are adopted OMG standards imported by FIBO Production, so they count as PROD.

## 4. Imports: OMG Commons and LCC

Recent FIBO releases moved general concepts out into two OMG specifications:

- **Commons** (`https://www.omg.org/spec/Commons/`): names, identifiers, dates and durations, collections, classifiers, quantities. For example, *has date of issuance* and *has name* are Commons properties.
- **LCC**, Languages, Countries and Codes (`https://www.omg.org/spec/LCC/`): ISO 3166 countries and regions.

Both are downloaded by `fibo_extract/fetch.sh` and parsed with FIBO, so their IRIs are validated like FIBO's.

## 5. How the dictionaries use FIBO

| FIBO element | Becomes | Example |
|---|---|---|
| Class hierarchy | Sub-type code lists and classification dimensions | *bond*, *treasury bill*, *commercial paper* become `sub_type` values |
| Datatype property | A FLAT key | *is perpetual* becomes `is_perpetual` |
| Object property to a value class | A FLAT key, or a FLAT_ENUM key when the target has named individuals | *has accrual basis* to *day-count convention* becomes `day_count_convention` |
| Object property to a schedule or collection | REPEATING data, stored outside the flat object | *call feature* comprises *call schedule* |
| Object property to a party or another instrument | RELATIONSHIP: only an identifier is kept | *is issued by* becomes `issuer_lei` |
| MD domain concept | NOT_REFERENCE: listed but excluded | *debt yield to maturity*, *pool factor* |
| Restriction | Applicability and conditions | a *zero coupon bond* has *zero coupon terms*, so `coupon_rate` does not apply |

Every key records `fibo_match`:

- **EXACT**: FIBO defines this concept with this meaning.
- **NEAREST**: the closest FIBO concept; the key is narrower, broader or flattened. The difference is explained in `notes`, and the non-FIBO source is named in `source`.
- **NONE**: FIBO has nothing usable. `fibo_maturity` is then NON_FIBO and `source` names the standard or practice used.

## 6. Coverage by asset class

{{LANDSCAPE_TABLE}}

Coverage ratings mean: **strong**, most Tier 1 and Tier 2 keys map to FIBO concepts; **partial**, the instrument types exist but many terms come from other sources; **thin**, FIBO lacks the core entity.

## 7. Cross-cutting gaps and the non-FIBO sources used

| Gap | Effect on the dictionaries | Source used instead |
|---|---|---|
| No curve, curve point, volatility surface or tenor grid | Market data constructs are designed as NON_FIBO entities | Platform design, built from FIBO building blocks (benchmark, currency, duration) |
| No exchange contract specifications | Futures and listed options take contract terms from the exchange | Exchange contract specifications (for example ASX 24 rules) |
| No quoting conventions per instrument | `quote_convention` is a NEAREST key | Market practice by instrument type |
| No asset-class code list | `asset_class` values follow FIBO's top-level classes | ISO 10962 (CFI) categories as a cross-check |
| Bank capital instruments (Tier 2, AT1), covered bonds, NCDs as securities | Covered by dimensions with NON_FIBO values | Basel III and prudential standards, market practice |
| CDS reference entity, reference obligation and seniority | Credit dictionary adds them as NON_FIBO | ISDA Credit Derivatives Definitions (cited by name only) |
| FX currency pair and NDF | FX dictionary adds them as NON_FIBO | Market practice, EMTA templates for NDF fixings |

## 8. Reproducing the extract

```
cd fibo-dictionary/fibo_extract
./fetch.sh                    # clones FIBO master_2026Q3 and downloads Commons and LCC into src/
python3 -I extract.py         # writes raw/*.csv (needs rdflib)
python3 -I focus.py fi        # writes raw/focus_fi.md, the evidence report for fixed income
python3 -I q.py "bond"        # prints one class with its own and inherited restrictions
cd .. && python3 build_dictionary.py   # rebuilds the dictionaries; fails on any unknown IRI
```
