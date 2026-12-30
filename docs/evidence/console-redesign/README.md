# Activation Assurance Console — Visual Redesign Previews

> **Evidence boundary:** These files are **newly rendered presentation previews** for the activation assurance console visual redesign (`feat/activation-console-visual-redesign`). They are strictly separate from — and do not modify or replace — the preserved historical acceptance records under `docs/evidence/activation-assurance/` (`run01`, `run02`, and `original-files.json`).

All before-and-after pairs were rendered in headless Chromium against the **exact same live verified local PostgreSQL 17.11 + SQLite evaluator + independent HTTP receiver backend** (`36/36` acceptance checks, 164 historical decision rows compared, 20 eligibility rows, 0 oracle differences). No operational outcomes or audience decisions were invented.

See [provenance.json](provenance.json) for exact baseline (`1b44e47864fd0349d2730268d21aa0c3a25f1f5f`) and redesigned web asset SHA-256 digests, browser version, and per-image hashes.

## Comparable Before vs After (`1440×1200`, Brand: `atlas`)

| View | Published Baseline (`1b44e47`) | Redesigned Activation Console |
|---|---|---|
| People & eligibility (`people`, `day3-restated-history`) | [before-people-1440.png](before-people-1440.png) | [after-people-1440.png](after-people-1440.png) |
| Delivery & recovery with live receipt readback (`delivery`) | [before-delivery-1440.png](before-delivery-1440.png) | [after-delivery-1440.png](after-delivery-1440.png) |

## Representative Operational & Responsive Views

- [Bitemporal publication history (`1440×1200`)](after-history-1440.png)
- [Destination reconciliation matrix (`1440×1200`)](after-reconcile-1440.png)
- [Source evidence & control boundaries (`1440×1200`)](after-proof-1440.png)
- [Mobile eligibility (`390×844`)](after-mobile-people-390.png)
- [Mobile compact eligibility (`320×844`)](after-mobile-people-320.png)
