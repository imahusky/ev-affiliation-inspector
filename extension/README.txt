EV Affiliation Inspector v0.2.0 — unofficial beta

INSTALL / UPDATE
Extract the ZIP to a persistent folder. In chrome://extensions (or edge://extensions), enable Developer mode, disable the old prototype, and choose Load unpacked. Select the extracted folder containing manifest.json. Open https://www.expertvoice.com/, sign in, and click the extension icon. Pin it if useful.

USE
Search and filter returned brand entitlements. Export CSV for spreadsheets or JSON for comparisons. To compare, have another member export JSON, open your own extension, and select their file under Compare reports. Your current report is the left side. Missing entries are labelled Not returned. Copy summary is useful for Discord.

PRIVACY
No external collection, persistent storage, remote scripts or additional extension permissions. The default privacy checkbox removes non-Mountaineers affiliation details from summary and JSON but retains the count omitted. Brand access patterns, Mountaineers classifications, and capture times remain; exports are not guaranteed anonymous. Uncheck to include all affiliation metadata if desired. Imported reports are processed locally and forgotten when popup closes. CSV includes brand access only.

LIMITS
Classifications reflect the latest application, not proof of active authorization. Counts combine all affiliations, including omitted ones. Comparison cannot attribute differences to a particular affiliation and does not measure discount percentages. Brand names are joined to the entitlement API using orgId; if the directory fails, IDs are still shown. API changes can break the extension. The POST lookup is the same as in the live-tested v0.1.0. No membership changes are submitted. This version has syntax and captured-response fixture checks, but has not been live-tested in Chrome. Black Diamond tier detection is deferred; it requires a separate authenticated storefront capture. Not affiliated with ExpertVoice or The Mountaineers.
