# EV Affiliation Inspector

Independent, unofficial browser extension for inspecting your own ExpertVoice affiliation classifications and account-wide brand entitlements.

## Development beta v0.3.0

Download the packaged ZIP from a successful GitHub Actions run and extract it. In Chrome or Edge, enable Developer mode on the extensions page, choose **Load unpacked**, and select the extracted folder containing `manifest.json`. For a source checkout, first generate icons: `mkdir -p extension/icons; for size in 16 32 48 128; do python3 scripts/render_icon.py "$size" "extension/icons/icon${size}.png"; done`. Sign in at https://www.expertvoice.com/ and open the extension from the toolbar.

The main view shows active affiliations, class IDs, combined account brand counts and an expandable searchable brand directory. Advanced diagnostics optionally includes expired and other-status teams, JSON and CSV exports, and a copyable summary. By default reports limit affiliation details to The Mountaineers and omit brand-level records. Uncheck the organization filter to include other organizations. Enable detailed brand entitlements explicitly to export those records in JSON or CSV.

## Privacy and limitations

Uses the current authenticated session and undocumented ExpertVoice lookup APIs. No membership changes, external report transmission, tracking, or persistent extension storage. Exported data may reveal private access patterns; review before sharing and comply with ExpertVoice terms. Never commit real reports, HAR files or credentials. Latest application classes are not proof of current authorization. Brand counts combine affiliations and do not measure discounts. API changes can break the extension.

Not affiliated with or endorsed by ExpertVoice or The Mountaineers. Chrome Web Store publication remains pending terms review, security review and live testing.

Run synthetic report tests with `node --test tests/report.test.js`.
