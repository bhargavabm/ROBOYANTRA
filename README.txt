Roboyantra V7 (security-hardened static build)

Open index.html in a browser, or double-click START_WINDOWS.bat (serves only on 127.0.0.1:8000).
WebGL is required for live models. Each platform has its own page and model download.
Configurations are planning preferences. No orders or payments are transmitted.

Security notes
- Static site: no server, database, accounts, admin routes or API keys.
- Content Security Policy blocks inline and third-party scripts. Inline styles are allowed.
- Browser storage holds only the demo bag (localStorage key "ry6"), validated on load.
- Enquiry and bag downloads are created locally and are never uploaded.
- Security headers live in _headers (Netlify and Cloudflare Pages). Hosts without that
  file need the same headers configured in their own settings.
- Deploy only the website files. Do not publish the .git folder.
