# Fixed income dictionary

{{PROVENANCE}}

> **Review status: checkpoint 2b.** Sub-types, dimensions and the {{N_TIER1}} Tier 1 keys (checkpoint 2a), plus {{N_TIER2}} Tier 2 keys, {{N_TIER3}} Tier 3 keys, data kept outside the flat object, and gaps (checkpoint 2b). Illustrative example objects follow once the tiers are agreed.

Fixed income is the template for the other asset classes: the structure, the shared keys and the way FIBO is used here are reused for each of them.

## 1. Sub-types

`sub_type` is the primary structural category. It answers one question: *what kind of debt security is this, structurally?* Each value maps to one or more FIBO classes.

{{SUBTYPES}}

**Why these seven.**

- They are the structural forms that change which keys apply. Bonds have coupons, call schedules and long maturities. Bills, CP and discount NCDs have none of these and are quoted as yields. Securitised tranches have pools, factors and waterfalls.
- Each is a FIBO class, or the nearest FIBO class when FIBO splits it differently:
  - FIBO separates treasury bills (by issuer) from bills of exchange and bankers' acceptances (by legal form). Both are short-term discount paper, priced and checked the same way, so they share the BILL value.
  - FIBO models a certificate of deposit as a deposit-account product. The Eurodollar deposit is the only traded CD in FIBO. CERTIFICATE_OF_DEPOSIT is therefore a NEAREST mapping.
  - RMBS and CMBS map to FIBO Development classes. ABS is Production.
- They line up with ISO 10962 CFI groups, which is used as a cross-check: BOND corresponds to DB (bonds), DT (medium-term notes), DC (convertible bonds), DW (bonds with warrants) and DN (municipal bonds). BILL, CERTIFICATE_OF_DEPOSIT and COMMERCIAL_PAPER correspond to DY (money market instruments). ABS corresponds to DA, and RMBS and CMBS to DG (mortgage-backed securities).

**What is deliberately not a sub-type.** Floating, zero coupon, callable, putable, convertible, inflation-linked, perpetual, covered, Tier 2 and AT1 are all FIBO subclasses of *bond*, but they are independent of each other. A bank can issue a callable, subordinated, floating rate Tier 2 bond. Encoding them in `sub_type` would multiply the code list (callable floating subordinated...). They are separate keys below.

**Considered and left out for now:** strips (FIBO *strip*), loans and loan participation notes (not securities priced by the platform), CDO tranches (FIBO Development, rare in the Australian market), and structured notes and certificates (FIBO places them under pool-backed securities, but they behave like derivatives and belong with the asset class of their payoff). Each can be added as a value without renaming anything.

## 2. Classification dimensions

| Dimension | Key | Tier | Values | FIBO basis |
|---|---|---|---|---|
| Structure | `sub_type` | 1 | BOND, BILL, CERTIFICATE_OF_DEPOSIT, COMMERCIAL_PAPER, ABS, RMBS, CMBS | Subclasses of *tradable debt instrument* |
| Issuer type | `issuer_sector` | 1 | SOVEREIGN, SUB_SOVEREIGN, SUPRANATIONAL, AGENCY, FINANCIAL, CORPORATE, SPECIAL_PURPOSE_VEHICLE | *sovereign debt instrument*, *municipal security*, *corporate bond*; *supranational entity*, *government agency*, *financial institution* |
| Interest | `coupon_type` | 1 | FIXED, FLOATING, ZERO, STEP, VARIABLE | *fixed / variable / stepped / zero coupon terms*, *floating rate note* |
| Rank | `seniority` | 1 | SENIOR_SECURED, SENIOR_UNSECURED, SENIOR_NON_PREFERRED, SUBORDINATED, JUNIOR_SUBORDINATED | *is subordinated*, *is subordinated to* (values NON_FIBO) |
| Inflation | `inflation_linked` | 1 | true / false | *inflation-linked bond* |
| Maturity | `is_perpetual` | 1 | true / false | *perpetual bond* |
| Embedded options | `is_callable`, `is_puttable`, `is_convertible` | 2 (next checkpoint) | true / false | *callable bond*, *put feature*, *convertible bond* |
| Principal | `is_amortising` | 2 (next checkpoint) | true / false | *amortizing bond*, *sinking fund amortization terms* |
| Collateral | `collateral_type` | 2 (next checkpoint) | to be proposed (unsecured, cover pool, specific assets, receivables pool, mortgage pool) | *secured bond*, *unsecured bond*, *collateral*, *debt pool* |
| Capital treatment | `regulatory_capital_tier` | 2 (next checkpoint) | to be proposed (none, Tier 2, Additional Tier 1) | NON_FIBO (Basel III) |
| Securitisation rank | `tranche_seniority` | 2 (next checkpoint) | to be proposed (senior, mezzanine, junior, equity) | *tranche*, *attachment point*, *senior / mezzanine CDO tranche* (DEV) |

How the scope list in the brief maps onto these dimensions:

| Instrument family | Classification |
|---|---|
| Government bond | BOND + SOVEREIGN |
| Treasury bill / note | BILL + SOVEREIGN + ZERO |
| Inflation-linked government bond | BOND + SOVEREIGN + `inflation_linked` true |
| Semi-government bond | BOND + SUB_SOVEREIGN |
| Supranational or agency bond | BOND + SUPRANATIONAL or AGENCY |
| Bank senior bond | BOND + FINANCIAL + SENIOR_UNSECURED |
| Covered bond | BOND + FINANCIAL + SENIOR_SECURED + `collateral_type` cover pool |
| Tier 2 note | BOND + FINANCIAL + SUBORDINATED + `regulatory_capital_tier` Tier 2 |
| AT1 / hybrid capital note | BOND + FINANCIAL + JUNIOR_SUBORDINATED + `is_perpetual` true + `regulatory_capital_tier` AT1 |
| Corporate bond | BOND + CORPORATE |
| FRN | BOND + FLOATING |
| Zero coupon bond | BOND + ZERO |
| Callable / putable bond | BOND + `is_callable` / `is_puttable` true |
| Convertible bond | BOND + `is_convertible` true |
| Bank bill | BILL + FINANCIAL + ZERO |
| NCD | CERTIFICATE_OF_DEPOSIT + FINANCIAL + ZERO |
| Commercial paper | COMMERCIAL_PAPER + CORPORATE or FINANCIAL + ZERO |
| RMBS / CMBS / ABS | RMBS / CMBS / ABS + SPECIAL_PURPOSE_VEHICLE |

## 3. Tier 1 keys

{{TIER1_TABLE}}

## 4. Applicability matrix (Tier 1)

R required, O optional, C conditional (see the condition column), - not applicable.

{{TIER1_MATRIX}}

## 5. Allowed values (fixed income keys)

Shared keys' values are listed in `01_shared_keys.md`.

{{TIER1_VALUES}}

## 6. Notes and non-FIBO sources

{{TIER1_NOTES}}

## 7. Tier 2 keys

Defaults taken where review questions were open: Tier 2 holds keys that checks, scope or publishing use, and the rest are Tier 3. `first_call_date` is kept flat while the full call schedule is repeating data. `amount_outstanding` stays in the object and is versioned. `rating_band` is flat and agency ratings sit in a child table. `ex_coupon_days` and `index_lag_months` are NON_FIBO keys.

{{TIER2_TABLE}}

## 8. Tier 3 keys

{{TIER3_TABLE}}

## 9. Applicability matrix (Tier 2 and Tier 3)

{{TIER23_MATRIX}}

## 10. Allowed values (Tier 2 and Tier 3 keys)

{{TIER23_VALUES}}

## 11. Notes and non-FIBO sources (Tier 2 and Tier 3)

{{TIER23_NOTES}}

## 12. Repeating data (child tables, not in the flat object)

{{REPEATING}}

## 13. Relationships (only an identifier key in the flat object)

{{RELATIONSHIPS}}

## 14. Excluded market data and analytics (NOT_REFERENCE)

{{EXCLUDED}}

## 15. FIBO gaps and how they are filled

| Gap | How it is filled | Source |
|---|---|---|
| No covered bond, Tier 2 or AT1 class | `seniority`, `collateral_type` (COVER_POOL), `regulatory_capital_tier` | Basel III and prudential standards; market practice |
| NCD only as a deposit-account product | `CERTIFICATE_OF_DEPOSIT` as a NEAREST mapping | Market practice |
| Government and municipal classes are US and UK oriented | `issuer_sector` combines instrument and entity classes | FIBO entity classes |
| No seniority ranks; tranche ranks only in Development | `seniority`, `tranche_seniority` market-practice values | Market practice, CDS seniority levels |
| Only a monthly recurrence individual | `coupon_frequency` codes | Market practice |
| No overnight-compounding observation method | `float_rate_method` | Market practice for term and overnight-rate notes |
| No ex-coupon period, index lag or base index value | NON_FIBO keys | Bond terms and market rules |
| No inflation index code list | `inflation_index` codes | Index publishers (national statistics offices) |
| No expected maturity for tranches, no tranche class | NON_FIBO and NEAREST keys | Offering documents, servicer reports |
| No quoting convention, no country of risk | Shared NEAREST keys | Market practice; LCC countries |
| Mortgage-backed securities, ratings, default status, pool factor and lifecycle statuses are Development | Used and flagged DEV | FIBO Development |
