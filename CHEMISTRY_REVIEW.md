# Reef Tools Pro — Water Chemistry Review

**Status:** Initial source mapping and code review; not yet a completed scientific validation.  
**Working branch:** `reef-tools-pro-calculation-fixes`  
**Purpose:** Make every water-chemistry recommendation, explanation and calculator traceable to an appropriate source.

## Reference approach

Randy Holmes-Farley is a principal reef-aquarium chemistry reference for the topics he has written about. His Reef2Reef articles are particularly useful for practical reef-specific explanations of alkalinity, calcium/alkalinity supplementation, pH/CO₂, magnesium and nutrients.

He is not the only authority. Use:
1. Reef-specific chemistry literature and Randy Holmes-Farley's articles for practical reef-aquarium interpretation.
2. Peer-reviewed seawater chemistry and marine science for underlying chemical principles.
3. Current manufacturer labels and technical sheets for commercial product composition, concentrations and safety limits.
4. Independent testing or documented tank measurements where a claim concerns real-world performance.

A citation is not an endorsement. Do not imply Randy has reviewed or approved Reef Tools Pro unless he explicitly agrees.

## Copyright and attribution

- Facts, equations and scientific principles can inform independently written explanations and independently implemented calculations.
- Write all explanatory copy in Reef Tools Pro's own words.
- Link to and credit the original author and publisher.
- Do not reproduce substantial passages, distinctive phrasing, diagrams, tables or images without permission or a suitable licence.
- Attribution does not itself grant reproduction rights.
- Any permission request should identify the exact material, intended commercial use, media, territory and duration. Confirm who owns the relevant rights before reproducing material.

## Initial audit observations

These are issues to investigate, not automatic instructions to change all targets.

### 1. Coral-group target ranges are narrower than the broad reef ranges in Randy's reference

The current Water Chemistry page sets:
- Salinity: 34–35 ppt.
- pH: generally 8.1–8.3 (fish-only upper bound 8.4).
- Alkalinity: broad acceptable 7–11 dKH, with narrower group-specific preferred ranges for some coral groups.
- Calcium and magnesium: narrower coral-group ranges.

Randy's *Optimal Parameters for a Coral Reef Aquarium* gives broader general reef-aquarium ranges (including salinity 34–36 ppt, pH 7.8–8.55, alkalinity 7–11 dKH, calcium 400–550 ppm and magnesium 1250–1400 ppm).

**Action:** Do not simply replace the app's ranges with Randy's. Establish the evidence and rationale for each coral-group-specific range, distinguish a practical target from an acceptable range, and show users that stability and tank context matter. Record source, date and confidence for every range.

### 2. Nutrient ranges need a separate review

The Tracker currently has low nitrate/phosphate ideal ranges that differ from the broad ranges in Randy's older *Optimal Parameters* article. His nutrient recommendations have also been discussed and updated in later Reef2Reef material.

**Action:** Reconcile nitrate and phosphate targets with newer sources, distinguish low-nutrient systems from general mixed reefs, and avoid presenting a single nitrate:phosphate ratio as a universal target. Do not change the app's targets until the review is complete.

### 3. The chemistry-page “fix-it order” is too absolute

The current page says: salinity → magnesium → alkalinity → calcium → pH, and says not to chase calcium or alkalinity while salinity or magnesium is off.

**Action:** Reword this as a diagnostic sequence rather than a mandatory correction order. Correct salinity measurement/volume assumptions first; assess magnesium where relevant to precipitation and stability; then decide whether calcium and alkalinity need independent or balanced correction. pH requires diagnosis of CO₂, aeration, alkalinity and measurement accuracy, not simply being the final step in a fixed sequence.

### 4. Calcium-to-alkalinity consumption ratio needs a stronger caveat

The page uses approximately 7 ppm calcium per 1 dKH alkalinity as an ongoing calcification estimate. This is useful stoichiometric guidance, but actual aquarium measurements can depart from it because of non-calcification processes, water changes, salt mix composition, test error and dosing methods.

**Action:** Keep it as an approximate maintenance relationship, never as a rule that every one-off correction must be paired. Cross-reference Randy's article *When Do Calcium and Alkalinity Demand Not Exactly Balance?*

### 5. pH explanation needs precise wording

The page currently describes pH as mostly an outcome of alkalinity and room-air CO₂. This is directionally useful but should not suggest alkalinity alone determines pH.

**Action:** Explain the carbonate system, dissolved CO₂, gas exchange, photosynthesis/respiration, dosing chemistry and test calibration. Avoid recommending buffers as a general low-pH cure.

### 6. Dosing engine factors

The shared engine currently includes pure-chemical factors and product-specific factors. The prior audit corrected Red Sea Foundation C powder and Seachem Reef Advantage Magnesium powder factors and applied a 25 ppm/day Seachem magnesium product limit.

**Action:** Independently recalculate every factor from chemical composition/hydration state or current manufacturer concentration. Record units, assumptions, product formulation, source URL, date checked and any uncertainty. Product-specific label limits must override generic parameter limits. Do not infer that all products with similar names have the same formulation.

### 7. Water-change model and safety

The shared engine caps daily changes and reports whether the target was reached within the maximum number of changes.

**Action:** Verify dilution math, rounding, replacement-water assumptions and all edge cases. Keep recommendations parameter-specific; a single universal safe percentage or daily change is not appropriate for every situation.

## Claim-level review register

For each claim, record:
- Claim ID and exact user-facing wording.
- Parameter and units.
- Whether it is a natural-seawater reference, broad reef range, coral-group preference, product label limit or mathematical constant.
- Source URL, author/publisher, publication/update date and access date.
- Evidence type and confidence.
- Reviewer and review date.
- Any limitations, conflicting recommendations or required warnings.

Do not mark a claim as verified merely because a general article mentions the topic. Verify the exact numerical value, unit, conditions and context.

## Next review sequence

1. Parameter targets: salinity, temperature, pH, alkalinity, calcium, magnesium, nitrate and phosphate.
2. Pure-chemical stoichiometry and hydration-state factors.
3. Every commercial product factor against the current product label.
4. Dosing safety limits and multi-day schedules.
5. Water-change dilution and rounding behaviour.
6. User-facing copy, warnings and citations.
7. Browser interaction tests and practical validation with test solutions / actual aquarium measurements where possible.

**Source index:** See [reef-chemistry-sources.json](reef-chemistry-sources.json).