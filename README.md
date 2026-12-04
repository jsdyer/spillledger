# Spill Ledger

Search the federal ship-source pollution compensation report by vessel, harbour, date, province, territory or file status, then follow the financial steps for one incident.

[Open Spill Ledger](https://coolcode.ca/spillledger/)

## Try it

<!-- coolcode:guide -->
Open Shared places to compare marine incidents with federal inventory sites. In Lunenburg, the Fund describes the 2021 Primo case as “No spill”, while Railway Wharf already has a fiscal entry in 2005–06. A shared name cannot identify the source of contamination.

The June 2015 Farley Mowat incident in Shelburne has separate claims by the town and the Canadian Coast Guard. Open its incident record to compare each claimant’s submission and offer alongside the shared recovery entry. Browse the other multi-claimant incidents or compare recoveries across cases.
<!-- /coolcode:guide -->

## Browse the records

The [incident directory](https://coolcode.ca/spillledger/records/) includes the full saved edition, links by the geographic section in the report, repeated reported locations and financial stage. Incident pages show the original PDF page for each claim and the incident-wide recovery. Records without a financial entry remain in the directory, including the report’s description, status, PDF page and exact explorer selection. The named Europe incident also links to a navigation aid in the same bay. Individual pages and comparison lists are generated during each build.

## Comparing places with Toxic Ground

[Shared places](https://coolcode.ca/spillledger/shared-places/) reads the two independently dated public indexes and loads the selected inventory region on demand. Open a case from Spill Ledger or start with an inventory site to keep it at the top of the comparison. Use the substance, medium and status controls to narrow the federal records. The two project paths must be served on the same origin for the comparison. Each main explorer still works independently.

The build writes `data/places.json` from the reviewed Fund edition. Toxic Ground supplies its own place counts and regional site files. Full matches require the same province or territory and place after normalizing case, accents, apostrophes and spacing. A separate partial match accepts a final comma-delimited locality when the full location did not match. We infer neither distance nor causation. There is no shared incident-to-site identifier. Fund claims and recoveries cannot be added to or reconciled with site expenditures from these files alone.

## Sources and interpretation

The 2023–24 Ship-source Oil Pollution Fund annual report’s general-process table includes 121 incidents with 127 claim rows across British Columbia, Ontario, Quebec, New Brunswick, Nova Scotia, Newfoundland and Labrador, and Nunavut. The incident dates can predate the fiscal year by many years. Status, offers and recovery are as recorded in this edition of the report. The selection excludes the separate streamlined-claims table. It covers the fund’s cases, including preventive responses, so its counts cannot measure all spills in a harbour.

The importer reads the table geometry on PDF pages 63–76. It preserves multi-claim incidents, the claimant, decision and recovery text, and the original PDF page. A dash means that the publisher left that stage without an entry. For the February 2015 Cormorant incident in Bridgewater, the report lists $549,581.18 claimed, $515,267.25 offered and $375,000 recovered. Each belongs to a different financial stage.

[Fund’s 2023–24 annual report, claims appendix](https://ship-rail.gc.ca/sites/default/files/2025-09/ship_fund_-_2023-2024_annual_report.pdf#page=63)

## Refresh and verification

The archive is checked on the fourth of each month at 10:41 UTC. The collector checks the reviewed report file by checksum. A new fiscal report requires a reviewed source and extractor update. Install the pinned PDF-table reader with `python3 -m pip install -r scripts/requirements.txt` for extraction. The retrieval date records the last successful source check in UTC. The coverage on the homepage and in the tool describes the underlying records. A changed archive requiring review or a failed download leaves the previous edition available. The scheduled workflow validates the data, runs the tests and publishes the resulting snapshot. For a manual refresh, run `python3 scripts/refresh.py`.

The interface, selections and CSV exports run locally in the browser. Visiting a source or map link opens the publisher’s site. The offline build uses the checked-in edition. To build and preview it, run the following commands.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m http.server 8000 --directory dist
```

The Pages workflow also exercises the tool in Chromium at its project subpath and checks the mobile layout. Update the source sentence in `tool.json` and the marked guide above when changing coverage or interpretation.

<!-- schedule-reliability -->
## Schedule reliability

Public GitHub repositories can have scheduled workflows disabled after 60 days of inactivity. A separate weekly [schedule guard](.github/workflows/schedule-guard.yml) calls GitHub's enable-workflow API for an explicit list of refresh workflows and itself. It can restore workflows disabled for inactivity, preserves manually disabled workflows, and runs independently of collection failures.

This is an interim mitigation, not a scheduling guarantee: GitHub does not document active-workflow renewal as a permanent exemption, and scheduled runs can be delayed or dropped. A scheduler on our own Linux server is the planned independent trigger. The guard does not collect data, create dummy commits, or change source/check timestamps; successful collection and published data freshness still need monitoring.
<!-- /schedule-reliability -->
