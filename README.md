# EV Affiliation Inspector

Independent, unofficial browser extension for inspecting your own ExpertVoice affiliation classifications and account-wide brand entitlements.

## Beta v0.2.0

Clone or download this repository. In Chrome or Edge, open the extensions page, enable Developer mode, and choose **Load unpacked**. Select the `extension/` directory. Sign in at https://www.expertvoice.com/ and open the extension from the toolbar.

Features: affiliation classifications, searchable brand access, JSON and CSV exports, and local report comparisons.

## Privacy and limitations

The extension uses the current authenticated session and undocumented ExpertVoice lookup APIs. It does not submit membership changes or transmit reports to the developer. Reports may reveal private access patterns even when affiliation details are omitted. Share only with consent and in accordance with ExpertVoice terms. Never commit real reports, HAR files or credentials. Brand totals combine all affiliations; latest application classes are not proof of current authorization, and discounts are not measured. API changes can break the extension.

See [installation and usage notes](extension/README.txt). Not affiliated with or endorsed by ExpertVoice or The Mountaineers. Chrome Web Store publication is pending review of applicable terms, security, and testing.
