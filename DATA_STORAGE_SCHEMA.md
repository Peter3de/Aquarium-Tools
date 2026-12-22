# Reef Tools — Existing Data Storage Schema

**Audited branch:** `reef-tools-pro-calculation-fixes`  
**Purpose:** reference for future data-layer, migration and cloud-sync work. This describes the current implementation, not a proposed cloud schema.

## Browser storage inventory

### localStorage

| Key | Owner | Current purpose / shape |
|---|---|---|
| `reef-log` | Water Tracker | JSON array of saved water-test entries. |
| `reef-tank` | Water Tracker | JSON object containing tank/system settings (including volume and unit-related values). |
| `reef-charts` | Water Tracker | JSON object of chart visibility/preferences. |
| `reef-view` | Water Tracker | JSON object of view/panel preferences. |
| `reef-units` | Water Tracker | Unit preference string (`metric` or `us`). |
| `rc-prod` | Water Chemistry | JSON object mapping chemical groups to selected product indices. |
| `rc-vol` | Water Chemistry | System volume value. |
| `fav` | Coral Guide | JSON object keyed by coral name; favourite state. |
| `own` | Coral Guide | JSON object keyed by coral name; owned state. |
| `vr` | Coral Guide | JSON object of user-defined coral varieties, cleaned/limited by application code. |
| `lt` | Coral Guide | JSON object of saved tank/light settings. |
| `reefdata` | Coral Guide / Planner | Coral Guide snapshot used by the Planner; currently includes `v`, `t`, `fav`, `own`, `vr`, and `L`. |
| `cph` | Coral Guide | JSON object keyed by coral name containing user photo data URLs. |
| `reef-plan` | Coral Planner | JSON object containing layout dimensions, light settings, PAR settings, overrides and placed coral positions. |
| `fish-own` | Fish Guide | JSON object keyed by fish name; owned state. |
| `inv-own` | Invert Guide | JSON object keyed by invert name; owned state. |

The full transfer utility uses an explicit allowlist of known application keys. The Coral Guide's temporary `reeftest` storage probe is removed immediately and is not portable user data. New persistent keys must be added to the allowlist, tests and this inventory.

### IndexedDB

| Database | Store | Key strategy | Current contents |
|---|---|---|---|
| `coralprefs` | `s` | Out-of-line key; default key `data` | Coral Guide snapshot (same logical snapshot as `reefdata`). The full transfer utility exports only the `data` key; any `fh` file handle is device-local and omitted. |
| `reef-planner` | `b` | Out-of-line key | Planner tank background photo stored at key `bg` (image data URL). |
| `reef-fish` | `p` | `keyPath: id` | Photo records: `id`, `fish`, `t`, `d` (image data URL). |
| `reef-inverts` | `p` | `keyPath: id` | Photo records: `id`, `invert`, `t`, `d` (image data URL). Legacy invert records may use `fish` as the owner property and remain readable. |

Coral Guide photo data is also held in localStorage (`cph`), unlike Fish and Invert photos, which are stored in IndexedDB. This difference matters for future quotas, migration and cloud object storage.

## Existing whole-app transfer format

The full transfer page exports:

```json
{
  "app": "reef-tools-data",
  "version": 2,
  "exported": "ISO-8601 timestamp",
  "local": {},
  "idb": {}
}
```

- `local` contains selected Reef Tools localStorage keys as strings (the original serialized values).
- `idb.coralprefs` contains only the known `data` entry. A stored `fh` file handle is deliberately excluded because it is a device-local browser capability, not portable backup data.
- `idb.reef-planner` contains the `bg` value.
- `idb.reef-fish.all` and `idb.reef-inverts.all` contain all records from their keyed stores.
- The importer recognises this full format, makes a pre-import export, removes only the explicitly allowlisted Reef Tools localStorage keys, restores local values, and then writes the known IndexedDB stores.

The importer also recognises some older individual-tool backups. Those formats are not equivalent to a full-app backup and may omit photos or other tool data. There is no documented or tested migration from an earlier whole-app backup version to v2: full-app files with any version other than 2 are rejected before writes. Do not label an older file as v2 or attempt an automatic conversion without first identifying its exact historical schema and adding fixture-based migration tests.

## Record shapes and identity findings

The source-page audit confirms these more specific contracts:

- **Water Tracker readings:** `reef-log` is an array of `{d, v}` entries. `d` is a calendar-date string (`YYYY-MM-DD`) and is the current upsert identity; `v` is a map of numeric readings keyed by `sal`, `temp`, `ph`, `alk`, `ca`, `mg`, `no3`, `po4`, `nh3` and `no2`. Saving an existing date updates supplied readings and retains earlier values for blank fields. This is not yet a stable cross-device record ID.
- **Water Tracker tank settings:** `reef-tank` stores `D` (three dimensions), `sumpL`, `litL`, `su` and `gp`. Volumes are stored in litres; display units are separate in `reef-units`.
- **Coral Guide snapshot:** `{v:1,t,fav,own,vr,L}`. `fav` and `own` use numeric catalogue indexes as object keys; `vr` uses the same indexes for arrays of custom variety names; `L` stores light/tank settings. The app sanitises these values against the current catalogue, so numeric indexes are not safe permanent cloud identifiers if catalogue ordering changes.
- **Coral Guide photos:** `cph` is an object keyed by coral display name, with JPEG data URLs as values. Display names are more readable than numeric indexes but can change or collide; future migration should introduce stable species/catalogue IDs and an explicit alias map.
- **Coral Planner:** `reef-plan` stores settings plus `placed`, an array of `{j,x,d}`; `j` is a coral catalogue index, and `x` / `d` are placement coordinates. The separate Planner backup uses coral names in its portable representation and resolves them back to current indexes on restore. This name-based mapping should be preserved and tested when catalogue entries are renamed.
- **Fish and Invert photos:** records have generated string `id`, owner name (`fish` or `invert`), numeric millisecond timestamp `t`, and JPEG data URL `d`. Invert reads retain compatibility with legacy `fish` owner fields. The generated IDs are suitable as local record keys but should be retained unchanged during migration; do not regenerate them during sync.

**Migration implication:** do not treat current catalogue indexes, display names, or dates as interchangeable global IDs. A future canonical schema should add stable IDs while preserving the original source identity and a reversible mapping. Existing local records should be migrated in place or copied with a verified rollback path; do not silently rewrite the current v2 backup format.

## Imported photo safety

Full-backup values are user-controlled input and must not be treated as trusted HTML. The Coral, Fish and Invert Guide photo renderers now accept only the JPEG data-URL format produced by the app's own image-resize flow (`data:image/jpeg;base64,...`). The Coral Guide also escapes the photo URL and display name before inserting them into an HTML attribute. The Planner similarly checks its stored tank-photo value before placing it in SVG markup. Invalid or unexpected photo values are ignored at display time; they are not automatically deleted from a user's backup.

This is a rendering safeguard, not a complete backup-size or schema validator. Future import work should also validate parsed JSON shapes, enforce reasonable per-photo and total payload limits, reject duplicate photo IDs, and test malicious/malformed photo values in both standalone and combined app contexts.

## Risks and migration requirements

1. **No single source of truth:** Coral Guide state is mirrored in localStorage and IndexedDB; Planner reads the Coral Guide snapshot. Future repository methods must define which copy is authoritative and how to recover from divergence.
2. **Photo inconsistency:** Coral Guide photos are localStorage data URLs, while Planner/Fish/Invert photos are IndexedDB data URLs. A future migration should move binary assets to Blob/object storage only after a tested, reversible migration.
3. **File handles are device-local capabilities:** A stored File System Access API handle must not be uploaded or treated as a portable user document. Cloud backup should store the actual data snapshot, not the browser handle.
4. **Restore is rollback-protected, not truly atomic:** the importer now validates the v2 payload before changes, downloads a safety export, and attempts to restore both localStorage and IndexedDB if any write fails. Browser APIs do not offer one transaction across these stores, and rollback can itself fail (for example, under quota pressure); in that case the downloaded safety file remains the recovery path.
5. **Known-store allowlist:** the transfer utility knows four IndexedDB databases. Any new database/store must be added to export, import, tests and documentation.
6. **Schema evolution:** the Coral Guide snapshot has its own `v:1`; the whole-app transfer format is `version:2`. Keep these versions separate and add explicit migrations.
7. **Cross-page parity:** individual HTML pages and the combined iframe shell must continue to use identical data contracts. A source-page change can be missed in the combined shell if not synchronised.
8. **No user/account identifier today:** all data is scoped by browser origin/profile. Account ownership, device registration and cloud sync are future capabilities, not current behaviour.

## Required Phase 0 tests

- Export/import round-trip with populated data from all six tools.
- Round-trip with no photos, many photos, and large photo payloads.
- Preserve the legacy `fish` owner property on old Invert photo records.
- Preserve Planner's Coral Guide linkage and layout after restore.
- Reject unsupported format versions and malformed payloads before destructive writes. (Implemented for the full v2 format.)
- Simulate localStorage quota failure and IndexedDB transaction failure; confirm original data can be restored. (Automated fake-adapter tests cover simulated localStorage quota failure, IndexedDB write failure, successful rollback, and incomplete rollback reporting. Real-browser quota/transaction fault injection remains outstanding.)
- Confirm an export/import on the combined app shell produces the same result as the standalone pages.
- Confirm browser file handles are excluded from portable export or intentionally omitted as device-specific metadata.


## Shared storage adapter foundation

`reef-storage-core.js` introduces an injected, provider-neutral adapter for the existing localStorage API:

- `getRaw(key)`: returns the stored string or `null` when absent.
- `setRaw(key, value)`: accepts strings only and lets provider/quota errors propagate.
- `remove(key)`: removes only the named key.
- `getJSON(key, fallback)`: returns the fallback only for a missing key; malformed JSON throws instead of silently replacing user data.
- `setJSON(key, value)`: serialises JSON and rejects values that do not produce JSON.

The adapters receive their providers by dependency injection and do not access browser globals. The IndexedDB adapter wraps an already-open database and exposes asynchronous `get`, `getAll`, `put`, `delete` and `clear` operations; each operation waits for transaction completion and propagates request/transaction errors. It supports both inline key-path stores (Fish/Invert) and out-of-line keyed stores (Coral preferences/Planner) by accepting an optional explicit key on `put`. The adapters are not yet loaded by application pages, do not change existing persistence behaviour, and do not perform migrations. `reef-storage-core-tests.js` exercises both adapters with fake providers; real-browser IndexedDB transaction testing and standalone/combined-page integration remain outstanding.


## Existing IndexedDB connection behaviour (integration audit)

The current pages open the databases independently:

- Coral Guide caches a promise for the `coralprefs` connection and rejects on open failure; its `pput`/`pget` methods have separate transaction wrappers.
- Coral Planner opens `reef-planner` and resolves failed open/read/write operations as empty/null/false values.
- Fish and Invert Guides open their respective databases and use separate `dbAll`/`dbDo` wrappers; failures are generally converted to empty arrays or `false`.

The new adapter deliberately has a stricter error contract: failed requests and transactions reject. When integrating it, page-level code must decide how to show storage failure to the user rather than silently interpreting a failed read as an empty photo collection. Existing connection-opening and upgrade code remains page-owned for now; the adapter accepts an already-open database. No page has been switched to it yet.
