# Reef Tools Pro — Architecture Audit and Implementation Backlog

**Audit target:** `reef-tools-pro-calculation-fixes`  
**Scope:** existing application structure, offline operation, local persistence, backup/restore, and the foundations required for Free and Pro.

## Executive recommendation

Keep Reef Tools **offline-first and local-first**. Do not replace browser storage with mandatory accounts or make network access a prerequisite for core reef tools.

Introduce Pro in layers around the current application:

1. A small shared application/platform layer for feature entitlements and data access.
2. Optional authentication for account-based features.
3. A server-side entitlement check for paid features and protected services.
4. Optional cloud backup/sync, without removing local storage or manual export.
5. Billing only after the product, support model, privacy policy, and merchant/tax approach are decided.

The existing six tools should remain usable in Free without sign-in. A user should be able to open the app offline, enter readings, use calculators and guides, and export their data.

## What exists today

### Application and deployment

- The project is a static HTML/CSS/JavaScript application. No `package.json` or existing application build pipeline was found at the audited branch root.
- `index.html` is the public landing page and links to the individual tool pages.
- `reef-tools.html` is a combined application shell. It embeds the individual pages as JSON-backed iframe documents, so source-page changes need to be synchronised into the combined shell.
- The PWA service worker (`sw.js`) precaches the app shell, tool pages, data files, fonts and icons. It uses a versioned cache and falls back to cached same-origin content when offline.
- The current architecture has no application backend, account service, subscription service or cloud database.

### Existing local data

The tools use both localStorage and IndexedDB.

| Tool / data | Current storage |
|---|---|
| Water Tracker readings and tank settings | localStorage: `reef-log`, `reef-tank` |
| Tracker display preferences | localStorage: `reef-charts`, `reef-view`, `reef-units` |
| Water Chemistry choices | localStorage: `rc-prod`, `rc-vol` |
| Coral Guide owned/favourite/variety/tank data | localStorage: `fav`, `own`, `vr`, `lt`, `reefdata` |
| Coral Guide photos/preferences | localStorage: `cph`; IndexedDB: `coralprefs` |
| Coral Planner layout/settings | localStorage: `reef-plan` |
| Coral Planner tank photo | IndexedDB: `reef-planner` |
| Fish owned list and photos | localStorage: `fish-own`; IndexedDB: `reef-fish` |
| Invert owned list and photos | localStorage: `inv-own`; IndexedDB: `reef-inverts` |

The pages share same-origin browser storage when opened from the same hosted origin. The combined shell embeds tool pages, so future platform integration must be tested in both the individual-page and combined-shell contexts.

### Backups and portability

- Individual tools have their own backup/restore workflows. Some backups intentionally omit photos.
- `reef-data-transfer.html` already provides a more complete whole-app export (format version 2). It gathers owned localStorage keys and known IndexedDB stores, including photo records, and can import that data.
- The full import creates a safety export, then replaces the known localStorage and IndexedDB data. This is useful existing groundwork, but a failed import can still leave a partially restored state; it is not a transactional cloud-sync system.
- Water Chemistry has no independent history backup because its saved state is limited to product selections and system volume.
- Data is currently device/browser-local. There is no account-based cross-device sync.

## Architectural principles

### 1. Free remains fully useful offline

- No mandatory login, account creation, subscription check or network request to open core tools.
- Existing calculators, guides, tracker entry, local saves and manual backups remain available offline.
- Do not put the core app behind a server-rendered login wall.
- If a Pro account is unavailable offline, show the last known Pro state where appropriate, but never block access to the user's local data or Free functionality.

### 2. Entitlements are not security boundaries in the browser

A client-side flag can control presentation, but it must not be the authority for paid services. Any cloud storage, API, shared resource or other server-side Pro operation must validate the authenticated user and current entitlement on the server.

Keep the entitlement interface provider-neutral, for example:

- `plan`: `free` or `pro`
- `features`: named capabilities
- `status`: active, trial, grace, expired or unknown
- `checkedAt` and optional `validUntil`
- `source`: local default or verified server response

The app should default safely to Free when it has no verified account entitlement. Offline grace for already-enabled local Pro features can be designed separately; it must not grant access to protected server resources.

### 3. Preserve the current data before migrating it

Do not perform a one-shot conversion of every storage key as the first Pro change. First create a documented, tested repository/adapter layer that can read and write the current keys and IndexedDB records.

Use a versioned canonical export/import format as the migration boundary. It should:
- include all existing localStorage data and known IndexedDB records;
- include photo blobs and metadata;
- validate schema and record sizes before applying an import;
- create and verify a safety backup;
- stage the import and report partial failures clearly;
- retain compatibility with existing backups.

### 4. Cloud sync must handle more than one device

A future sync model needs stable record IDs, per-record update timestamps/revisions, deletion tombstones, device identity and conflict handling. Avoid replacing a user's entire dataset with whichever device synced last.

Photos need an explicit upload/download strategy because they are binary IndexedDB records today. Sync should be resumable and should not prevent local use when unavailable.

### 5. Privacy and user control

Before cloud accounts launch, document exactly what leaves the device, what is stored, how long it is retained, how users export/delete it, and what happens when a subscription ends. Tank logs and photos should not be uploaded silently. Obtain explicit opt-in for cloud backup/sync.

## Recommended architecture (provider-neutral)

```
Static PWA / Reef Tools UI
  ├── Free tools (local-first, offline)
  ├── Feature/entitlement interface
  ├── Local data repository
  │     ├── Existing localStorage adapter
  │     └── Existing IndexedDB adapter (including photos)
  └── Optional online services
        ├── Authentication
        ├── Entitlement API (server verified)
        ├── Cloud backup/sync API
        └── Billing provider integration
                 │
                 └── Backend + database + object storage
```

The first implementation should introduce interfaces and tests without requiring a provider choice. Select the auth, backend/database, object storage and billing providers as a coherent stack rather than bolting unrelated services together.

## Implementation backlog

### Phase 0 — Stabilise and document current data (next)

- [ ] Create a storage inventory with key names, data shapes, owners and sensitivity.
- [ ] Document all IndexedDB databases, stores, key paths and photo/blob formats.
- [ ] Add automated round-trip tests for the full-app export/import format.
- [ ] Test imports with missing stores, malformed records, quota errors and interrupted writes.
- [ ] Make import safer: stage/validate first, retain rollback data, and clearly report any item that could not be restored.
- [ ] Verify that individual tool pages and the combined shell read/write the same expected data.
- [ ] Add a regression test that confirms the service-worker cache includes all required offline assets.

### Phase 1 — Introduce a platform layer (no accounts or billing yet)

**Initial implementation note:** `reef-storage-core.js` now exposes an injected localStorage adapter (`getRaw`, `setRaw`, `remove`, `getJSON`, `setJSON`). It has no browser-global dependency, performs no automatic repair of malformed JSON, and propagates quota/provider errors. The module now also wraps an already-open IndexedDB database with asynchronous get/getAll/put/delete/clear methods, waiting for transaction completion. Its fake-provider tests run in CI. Existing pages do not yet load or call this module; this is an isolated foundation, not an integrated storage migration.

- [ ] Add a small shared platform module with stable interfaces: `ReefStorage`, `ReefEntitlements`, `ReefAccount` and `ReefSync`.
- [x] Add the first provider-neutral localStorage adapter (`reef-storage-core.js`) with raw-string and JSON access; it does not migrate data or change existing tool storage calls.
- [x] Add and test an IndexedDB adapter over an already-open database; it supports the current keyed and key-path store patterns without creating databases or migrating user data.
- [ ] Integrate the shared adapter into standalone and combined pages only after parity and browser-context tests.
- [ ] Implement a default Free entitlement provider that works offline and requires no account.
- [ ] Replace hard-coded Pro checks (when introduced) with named feature capabilities, not scattered plan-name comparisons.
- [ ] Add tests for missing browser storage, quota errors, offline mode and older saved data.
- [ ] Keep the combined shell and standalone pages on the same platform-module version.

### Phase 2 — Decide and integrate account infrastructure

- [ ] Compare hosted authentication options against privacy, Australian business requirements, worldwide customer support, pricing and data-region needs.
- [ ] Decide whether accounts are required only for cloud services or also for managing a Pro subscription. Prefer account-optional Free use.
- [ ] Define account deletion, export, recovery and support procedures.
- [ ] Add sign-in/sign-out and account linking only after the provider and data ownership model are approved.
- [ ] Ensure local data remains available if authentication expires or the provider is unavailable.

### Phase 3 — Server-side Pro entitlements and billing

- [ ] Choose billing provider after comparing global tax/VAT/GST handling, merchant-of-record responsibilities, refunds, chargebacks, subscriptions and fees.
- [ ] Implement server-side payment webhooks and a durable entitlement record.
- [ ] Verify webhook signatures and make event processing idempotent.
- [ ] Never trust a browser-supplied `isPro` flag or payment success redirect.
- [ ] Add subscription lifecycle handling: trial, active, past due, cancelled, expired and refund/chargeback.
- [ ] Define what local Pro functionality does after cancellation and what happens to cloud-stored data.
- [ ] Add a support/admin process for subscription problems before public launch.

### Phase 4 — Optional cloud backup and sync

- [ ] Start with an explicit, user-triggered cloud backup/restore before attempting continuous sync.
- [ ] Encrypt transport, enforce user-level access controls and protect stored objects.
- [ ] Include photos and other IndexedDB assets, not just JSON/localStorage.
- [ ] Add versioning, restore points, conflict handling, deletion tombstones and sync status.
- [ ] Test two-device edits, offline edits, simultaneous changes, deleted records and interrupted photo uploads.
- [ ] Keep manual local export/import available to every user.

### Phase 5 — Product packaging and launch

- [ ] Agree the Free/Pro feature matrix before gating any existing feature.
- [ ] Add in-app plan explanation, upgrade flow and account/subscription management.
- [ ] Add privacy policy, terms, support and data-retention/deletion documentation.
- [ ] Add telemetry only with appropriate disclosure and consent; core app use should not depend on analytics.
- [ ] Test install/update/offline behaviour across desktop and mobile browsers.
- [ ] Run migration and recovery tests against realistic existing user datasets before release.

## Decisions intentionally not made yet

These are product/business choices, not safe assumptions to hard-code during the audit:

1. Which exact capabilities belong in Pro.
2. Whether Pro initially means advanced local features, cloud sync, or both.
3. Authentication/backend/database provider.
4. Billing provider and merchant-of-record approach.
5. Cloud storage region, retention period and photo limits.
6. Subscription cancellation and post-expiry access rules.

## Audit conclusion

The current application is a good base for an offline-first Free product. Its strongest asset is that the six tools already work as a collection of local browser tools with manual data portability. The main technical risk for Pro is not the absence of login; it is introducing accounts or sync in a way that fragments, overwrites or locks users out of their existing data.

**Recommended next engineering task:** complete Phase 0—document and test the existing data export/import and storage behaviour—then introduce the provider-neutral platform layer. Do not add a login screen or payment code yet.
