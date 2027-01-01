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

### 2. Nutrient ranges — preliminary review implemented

The Tracker now uses these practical operating bands (NO₃ / PO₄):
- Soft: 2–10 ppm / 0.03–0.10 ppm.
- LPS: 2–10 ppm / 0.03–0.10 ppm.
- Mixed: 2–10 ppm / 0.03–0.10 ppm (broadened from 2–5 / 0.03–0.05).
- SPS: 1–5 ppm / 0.01–0.05 ppm, retained as a narrower, conservative operating preference rather than a biological boundary.
- FOWLR: 0–20 ppm / 0–0.20 ppm, retained as a broad fish-only guide.

The tolerated bands remain unchanged. The Tracker now distinguishes preferred-band readings from readings outside the broader tolerated guide, and its nutrient advice no longer prescribes automatic water changes, extra feeding or media changes from a single result. It advises confirmation, attention to livestock condition and gradual changes. It also states that a fixed nitrate:phosphate ratio is not a universal target and that zero/undetectable results are not automatically harmful.

**Important evidence context:** Randy Holmes-Farley's 2025 *Randy’s Thoughts on Nutrient Target Ranges* describes his personal approach for a mature mixed reef as nitrate 5–50 ppm and phosphate 0.06–0.3 ppm, while explicitly noting that coral types, ammonia availability and particulate foods affect interpretation. These app bands are narrower practical starting points for group-based tracking, not a claim that Randy recommends those exact bands or that one range suits every aquarium. The 2024 discussion of 2–10 ppm nitrate and 0.03–0.1 ppm phosphate is also useful context. See [RHF nutrient target article](https://www.reef2reef.com/ams/randy%E2%80%99s-thoughts-on-nutrient-target-ranges.1087/).

**Export-method review implemented:** The Chemistry guide now distinguishes organic carbon dosing from granular activated carbon, explains that carbon dosing is not a predictable nitrate/phosphate dose formula, and covers skimmer/aeration risks, mechanical particulate capture, macroalgae harvest, phosphate-binding media and water-change limitations. It warns against treating methods as interchangeable or escalating from a single test. Sources added: Randy Holmes-Farley’s *Nitrate in the Reef Aquarium* and Bulk Reef Supply’s nutrient-control safety guidance.

**Other corrections:** Removed the implication that low magnesium must always be dosed first; it is assessed independently. Rewrote the precipitation explanation to describe saturation, pH, temperature, local concentration and dosing conditions rather than claiming that high calcium plus high alkalinity alone triggers precipitation. Corrected the help text that implied a fixed calcium/alkalinity pairing and mandatory correction order.

**Remaining action:** Validate each group-specific band and export-method claim against additional independent sources and experienced-aquarist feedback before marking the claims fully verified. Do not use nutrient ratios or a universal carbon dose as a dosing target.

### 3. The chemistry-page “fix-it order” is too absolute

The current page says: salinity → magnesium → alkalinity → calcium → pH, and says not to chase calcium or alkalinity while salinity or magnesium is off.

**Action:** Reword this as a diagnostic sequence rather than a mandatory correction order. Correct salinity measurement/volume assumptions first; assess magnesium where relevant to precipitation and stability; then decide whether calcium and alkalinity need independent or balanced correction. pH requires diagnosis of CO₂, aeration, alkalinity and measurement accuracy, not simply being the final step in a fixed sequence.

### 4. Calcium-to-alkalinity consumption ratio needs a stronger caveat

The page uses approximately 7 ppm calcium per 1 dKH alkalinity as an ongoing calcification estimate. This is useful stoichiometric guidance, but actual aquarium measurements can depart from it because of non-calcification processes, water changes, salt mix composition, test error and dosing methods.

**Action:** Keep it as an approximate maintenance relationship, never as a rule that every one-off correction must be paired. Cross-reference Randy's article *When Do Calcium and Alkalinity Demand Not Exactly Balance?*

### 5. pH explanation and status bands

The Water Chemistry page now explains that pH is influenced by alkalinity, dissolved CO₂, gas exchange, photosynthesis/respiration, temperature and additives. It distinguishes the group-specific preferred band from a broad reef-aquarium acceptable guide of 7.8–8.5, based on Randy Holmes-Farley's published range. A reading such as pH 8.0 is labelled acceptable but below preferred, not Low; only readings below 7.8 or above 8.5 trigger an out-of-band status. The page also describes the inside-air/outside-air aeration comparison for diagnosing persistent low pH and cautions against large temperature differences during the test.

**Remaining action:** Verify the pH measurement method and probe calibration guidance against additional sources; retain the caveat that 7.8–8.5 is a broad guide rather than a guarantee for every species or system. Avoid recommending buffers as a general low-pH cure.

### 6. Dosing engine factors

The shared engine includes pure-chemical factors and product-specific factors. A source cross-check found that the Red Sea Foundation C powder factor of 0.006 g/L per ppm did not match Red Sea's current stated concentration: 1 g per 100 L raises magnesium by 1.34 ppm. The matching factor is 1/(100 × 1.34) = 0.0074626866 g/L per ppm. The engine now uses that factor, and regression tests check both the manufacturer-derived factor and a 1 ppm increase in 100 L. Seachem Reef Advantage Magnesium remains at 0.0125 g/L per ppm, with its product-specific maximum of 25 g/80 L/day (about +25 ppm/day).

**Manufacturer daily-limit cross-check (2027-01-01):** Seachem's current Reef Builder instructions specify 3 g/150 L raises alkalinity by about 0.25 meq/L (approximately 0.7 dKH), with a maximum of 12 g/150 L/day. That label maximum is approximately 2.8 dKH/day; the engine's generic alkalinity planning cap of 1 dKH/day is more conservative. Seachem Reef Advantage Calcium specifies 5 g/150 L raises calcium by about 12 ppm and a maximum of 10 g/150 L/day (approximately 24 ppm/day); the engine's generic 20 ppm/day cap is more conservative. Seachem Reef Advantage Magnesium specifies 5 g/80 L raises magnesium by about 5 ppm and a maximum of 25 g/80 L/day (approximately 25 ppm/day); the engine correctly applies a 25 ppm/day product-specific cap. Seachem also cautions against directly mixing carbonate supplements with calcium, magnesium or strontium supplements. Its current official [Dose Calculators](https://www.seachem.com/calculators.php) page repeats the product-specific advice: Reef Advantage Calcium and Reef Advantage Magnesium should be separated from carbonate additives, preferably on alternate days or at least 30 minutes apart; Reef Builder should be separated from calcium, magnesium and strontium supplements on the same basis. The Water Chemistry page now states this scope explicitly rather than implying the timing advice applies only to magnesium. Product pages: [Reef Builder](https://www.seachem.com/reef-builder.php), [Reef Advantage Calcium](https://seachem.com/reef-adv-calcium.php), [Reef Advantage Magnesium](https://www.seachem.com/reef-adv-magnesium.php).

**Magnesium salt ionic-balance caution (2027-01-01):** The calculator's magnesium chloride hexahydrate and magnesium sulfate heptahydrate entries calculate the mass of each individual salt needed to supply a stated magnesium increase. They are not complete, interchangeable magnesium recipes. Magnesium sulfate alone can raise sulfate; magnesium chloride adds chloride. Randy Holmes-Farley explains that the appropriate chloride/sulfate mixture depends on the supplementation method, particularly whether calcium chloride is also used in a two-part system. Therefore, the Water Chemistry page now warns users not to treat either single-salt calculation as a balanced recipe and not to assume one fixed mixture ratio suits every aquarium. Sources: [Randy Holmes-Farley discussion of DIY magnesium recipes](https://reefkeeping.com/issues/2006-07/rhf/index.php) (also discussed in [this Reef Central thread](https://forums.reefcentral.com/threads/what-is-the-correct-diy-magnesium-solution.1741958/)); [Randy Holmes-Farley on sulfate accumulation from Epsom salts alone](https://www.reef2reef.com/threads/magnesium-chloride-and-sulfate.896592/).

**Important limitation:** These checks validate the current Seachem label limits and show the engine's generic alkalinity/calcium caps are more conservative for those two products. They do not validate the same caps for every pure compound or Red Sea product. Continue checking each formulation and label before treating any generic cap as universally safe; retain product-specific limits where manufacturers publish them.

**Action:** Continue independently recalculating every factor from chemical composition/hydration state or current manufacturer concentration. Record units, assumptions, product formulation, source URL, date checked and any uncertainty. Product-specific label limits must override generic parameter limits. Do not infer that all products with similar names have the same formulation.

### 7. Water-change model and safety

The shared engine caps daily changes and reports whether the target was reached within the maximum number of changes.

**Action:** Verify dilution math, rounding, replacement-water assumptions and all edge cases. Keep recommendations parameter-specific; a single universal safe percentage or daily change is not appropriate for every situation.

**Tracker volume import correction:** The Water Tracker stores the known total system volume as `litL` and the operating sump volume as `sumpL`, both in litres so they remain stable when the display units change. Water Chemistry previously looked for legacy `lit` and `sump` fields, so a current Tracker backup could fall back to a rough display-dimensions estimate and omit the explicitly entered sump volume. The import now reads `litL` and `sumpL` first, with legacy-field fallbacks retained. The Tracker stores display dimensions in centimetres, so its dimensions-based fallback remains in litres and adds the operating sump volume. The Chemistry input now accepts fractional litres and preserves two decimal places when importing, rather than rounding the volume to a whole litre (which could materially affect dosing in small aquariums). Source-level checks confirm the producer and consumer field names match. A full browser round-trip test remains outstanding.

**Replacement-water tolerance boundary defect found and corrected (2027-01-01):** The water-change planner previously rejected replacement water only when it was *above* `target + tolerance`. If replacement water equalled that boundary, repeated partial changes could approach the acceptable limit asymptotically but could not reach it in a finite number of changes (especially with the 25% per-change cap). The guard now treats equality as unreachable and reports `replacement-water-cannot-reach-target`; an exact-boundary regression case has been added. This avoids presenting an unattainable target as a normal multi-change plan.

**Display-rounding defect found and corrected (2027-01-01):** The engine floors its internal water-change fraction to six decimal places, but the page previously rounded the displayed percentage to the nearest 0.01 percentage point. That could display a slightly larger change than the engine had calculated, potentially exceeding the configured daily reduction cap by a small amount. The page now converts the percentage to a two-decimal value by rounding down, and calculates the displayed litre amount from that conservative displayed fraction. A shared `waterChangeDisplayFraction` helper and regression cases cover the boundary where a 1/15 fraction is displayed as 6.66%, not 6.67%. This is a mathematical/display consistency correction; it does not validate the biological appropriateness of the current parameter limits (alkalinity 1 dKH/day, calcium 20 ppm/day, magnesium 50 ppm/day), which remain planning assumptions requiring further evidence and review.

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