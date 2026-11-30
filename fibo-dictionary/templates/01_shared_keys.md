# Shared keys

{{PROVENANCE}}

These {{N_SHARED}} keys have one meaning in every asset class and are defined only here. Asset-class dictionaries reuse them and set only the tier, the applicability per sub-type and any condition. The CSV version is `01_shared_keys.csv`.

## 1. Design rules

**The object.** Each instrument has one flat, one-level key-value object (PostgreSQL JSONB) on `instrument_reference`, validated by the attribute catalog. Values are strings, numbers or booleans, never nested objects or arrays.

**Naming and formats.**

| Rule | Example |
|---|---|
| Keys are `snake_case` and vendor-neutral | `maturity_date`, not a vendor field name |
| Dates are ISO 8601 | `2033-11-21` |
| Currencies are ISO 4217 alpha-3 | `AUD` |
| Countries are ISO 3166-1 alpha-2 | `AU` |
| Units are stated in `unit_or_format` | `percent per annum` |
| Rates are stored in the stated unit, never as fractions | `4.25`, not `0.0425` |
| Booleans are `true` / `false` | `true` |
| Enumerated values are `UPPER_SNAKE_CASE` | `MODIFIED_FOLLOWING` |
| Boolean keys start with `is_` or describe a state | `is_perpetual`, `inflation_linked` |
| Multi-leg instruments use leg prefixes with the same meaning and values | `leg1_day_count_convention` |

**Flattenability.** Every FIBO concept considered is assessed as one of:

| Value | Meaning | Stored |
|---|---|---|
| FLAT | One value per instrument | In the object |
| FLAT_ENUM | One value from a controlled list (FIBO individuals where they exist) | In the object |
| REPEATING | One-to-many: schedules, baskets, listings | In a child table keyed by instrument, not in the object |
| RELATIONSHIP | Points to another entity (issuer, guarantor, underlying) | Only the identifier key is in the object; the entity holds the rest |
| NOT_REFERENCE | Market data or analytics (price, yield, accrued interest, current FRN coupon) | Excluded from the dictionary, listed so it is visible |

**Change frequency.** STATIC values are fixed at issue. SLOWLY_CHANGING values change occasionally but are not daily market data (status, amount outstanding, rating). The recommendation for each slowly changing value is given in the asset-class dictionary. The default is to keep it in the object and let the reference table's versioning record its history. Values that change on a schedule (pool factor, index ratios) go into their own dated table instead.

**Tiers.**

- **Tier 1**: needed for ID resolution, classification and scope, display and search, and the basic checks every instrument of the asset class needs. Each Tier 1 key has a one-line justification.
- **Tier 2**: needed for common sub-types, conditional checks and publishing.
- **Tier 3**: specialist or rarely used fields that FIBO supports.

**Platform use.** Each key lists why the platform needs it: ID_RESOLUTION (match a vendor or trade identifier to the instrument), CLASSIFICATION_SCOPE (collection rules, publishing groups, check-rule scope), QUALITY_CHECK (an input to a check), DISPLAY_SEARCH, PUBLISHING (sent to consumers or used to route publications).

**Promote to column.** `yes` means the value is also kept as a real indexed column on `instrument_reference`, because almost every query filters or joins on it. The JSONB value is still the source.

**Not in the dictionary.** System columns are not attributes: the platform's internal instrument identifier, the version and effective dates of a reference record, the source and lineage of each value, and audit timestamps. Vendor-specific identifiers and field names belong to the later mapping step.

## 2. Shared keys

{{SHARED_TABLE}}

## 3. Allowed values

{{SHARED_VALUES}}

## 4. Notes and non-FIBO sources

{{SHARED_NOTES}}

## 5. Points for review

1. `issuer_name`, and in fixed income `issuer_sector`, are denormalised copies of legal entity attributes, kept flat for search and scoping. The alternative is to resolve them through `issuer_lei` at query time.
2. `country_of_risk` has no FIBO concept. The proposed derivation is the issuer's domicile, or the guarantor's when a full guarantee applies.
3. `status` deliberately excludes credit default, which is a separate fixed income key so that defaulted bonds stay in scope for pricing.
4. `instrument_type` is derivable from `sub_type`. It is kept for cross-asset rules and checked for consistency.
5. The derivative asset classes added shared keys for tenors, expiry, listed contract terms, settlement, option terms, the underlying index and the clearing house. Leg keys (`leg1_*`, `leg2_*`) are interest rate derivative keys. Keys used by only one asset class stay in that dictionary until a second asset class needs them; then they move here without being renamed.
