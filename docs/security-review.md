# v0.3.0 security review (source inspection)

Scope: manifest, popup, collector, export helpers and CI. This is a manual source review, not a penetration test or certification.

- Manifest V3 uses activeTab and scripting, no persistent host permissions or background script.
- Popup checks the exact ExpertVoice HTTPS origin before injection. Collector requests relative paths with same-origin credentials, redirect rejection and request timeouts.
- Team lookup requests are limited to IDs returned for the current account. No mutation endpoints, credential extraction, access bypass or developer-operated server.
- Display data uses textContent, not HTML insertion; report imports and comparison removed.
- Default export omits brand records and unrelated affiliation details. Explicit opt-in enables detailed records. CSV quotes fields and neutralizes formula prefixes. Exported files and clipboard content remain under user control.
- No persistent extension storage, remote scripts or analytics.
- CI tests exercise synthetic data and package local files. Real account reports must not enter source control.
- Remaining risks: undocumented API contract and permission to distribute; incomplete/malformed server responses; privileged access data in user exports; third-party browser or device compromise; build dependency supply chain. Live testing of final UI and generated icons remains necessary.

Release gate: verify latest CI, review final package, validate live behavior, confirm ExpertVoice permission and complete current store disclosures. Do not publish solely on the basis of this review.
