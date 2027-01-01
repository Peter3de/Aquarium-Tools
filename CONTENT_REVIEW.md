# Reef Tools Pro — care-content review standard

**Register:** `reef-content-review.json`  
**Status at creation:** 90 species records pending individual source review (42 corals, 30 fish, 18 inverts).

## Purpose

Care notes are useful only when users can see what supports them. A species record must not be labelled reviewed merely because its scientific name looks correct or because a general reference page exists. Aquarium suitability, adult size, diet, behaviour and compatibility need their own evidence.

## Review each record

For every species, record and check:

1. Accepted scientific name, synonyms and taxonomic placement.
2. Adult size and growth/space considerations.
3. Minimum tank size or system maturity, clearly identified as an estimate where sources disagree.
4. Natural diet and practical captive feeding needs.
5. Temperament, territoriality, predation and likely tank-mate conflicts.
6. Reef compatibility, including known coral, clam, shrimp or other invert risks.
7. Habitat, flow, lighting and water-quality needs where relevant.
8. Any special warnings, collection concerns or acclimation requirements.

## Source hierarchy

Prefer, in order:

- Primary scientific literature and peer-reviewed research for biology and ecological claims.
- Specialist taxonomic databases (for example WoRMS, FishBase, SeaLifeBase and Corals of the World) for accepted names, synonyms and distribution.
- Manufacturer documentation for product-specific claims only.
- Public aquaria, university, government and established specialist husbandry sources for captive-care context.
- Experienced aquarist/community observations as supporting context only, clearly labelled as anecdotal and not treated as universal.

Retailer pages may be useful, but commercial claims should not be the sole support for a care recommendation. Record conflicting advice rather than silently choosing the most convenient value.

## Required record fields

A record can be marked `reviewed` only when it has:

- At least one relevant source URL for each material claim group.
- A short evidence note explaining which claim the source supports.
- Date accessed, reviewer and review date.
- Any caveat where the evidence is incomplete or contradictory.
- A next-review date (normally within 12 months, sooner if a material source or product changes).

If a claim cannot be supported, retain it as `pending` or mark it `needs-revision`; do not invent a citation.

## PAR model rules

PAR source data is tracked separately in `reef-par-sources.json` and the two lighting pages.

- Distinguish manufacturer specifications, independent underwater measurements, community measurements, extrapolations and unverified estimates.
- Keep the original test conditions with any measurement used: fixture generation, spectrum/channel settings, intensity, mounting height, tank dimensions, water depth, meter and sensor position.
- A BRS test may inform a fixture's coverage or mounting assumptions without supplying the exact number used by the planner. Say so.
- Never describe the planner heatmap as a BRS map or a measured result for the user's aquarium.
- Keep low-confidence presets visibly labelled. The custom PAR-meter option is the preferred calibration route.
- Revisit the model when new fixture generations or credible underwater test data become available.

## Review cadence and change control

Review all published records at least annually and sooner when a source changes, a product is discontinued/revised, or credible new evidence contradicts a recommendation. Update the JSON register in the same pull request as the relevant page content. Include a brief change note and preserve the previous source context in Git history.

**Current public-facing disclosure:** species-level citations are not yet attached to the individual care records. The guides therefore describe their care notes as general starting guidance until the record-level review is completed.
