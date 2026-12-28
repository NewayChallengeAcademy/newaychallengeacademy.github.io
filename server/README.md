# Neway school server

Use Python 3.11 or later. Run these commands in the site directory containing `index.html`. No pip dependencies or service subscription are needed.

## Local use

```sh
python3 -B server/school.py --port 8820
```

Open http://127.0.0.1:8820/ in a browser. Use Ctrl+C to stop. Both localhost and 127.0.0.1 are allowed in development. Keep using the same address to retain the same browser storage. The server binds exclusively to loopback. No coaching provider is enabled by default, so the English exercises use their built-in feedback. Static hosting such as GitHub Pages can run the browser experience but cannot run this server or set its response headers.

## HTTPS deployment

Use a dedicated, unprivileged service account on a private server. Make the website code read-only to that account. Allow it a private, writable directory outside the website for SQLite. Serve the school at its own hostname at the origin root. Have DNS for that hostname point to the machine running Caddy 2. Allow public TCP ports 80 and 443. Keep port 8820 private. Only enable HSTS on a hostname that will stay on HTTPS.

1. Start Python under a service supervisor. Replace the example hostname with the school hostname. The exact origin includes https and has no path or trailing slash.

```sh
export NEWAY_HOST=school.example.org
python3 -B server/school.py --origin "https://$NEWAY_HOST" --port 8820
```

2. Run Caddy under a separate service account on the same host, with permission for the public ports. Set the same hostname in its environment.

```sh
export NEWAY_HOST=school.example.org
caddy validate --config server/Caddyfile --adapter caddyfile
caddy run --config server/Caddyfile --adapter caddyfile
```

Caddy should be the first public proxy. It terminates TLS and overwrites the visitor's IP header. The Python service checks the exact host, expects this header for API requests under HTTPS and never trusts a browser's forwarded address in development. Do not put a separate file server or alias in front of this directory. The Python service uses an indexed allowlist that excludes the server itself, directories, hidden files, QA, source for the local voice service and unlisted file types. Voice setup text remains public. Restart after modifying the CSP or adding files.

3. Check the certificate, headers, the secure session cookie and the browser's offline installation on the actual domain.

```sh
curl -sSI "https://$NEWAY_HOST/"
curl -sS -o /dev/null -D - "https://$NEWAY_HOST/api/session"
```

Check the policy from `index.html` plus `frame-ancestors 'none'`, no sniffing, strict-origin-when-cross-origin, restrictive permissions, one year of HSTS, no framing, and an HttpOnly SameSite=Strict Secure cookie. Do not share the cookie or raw request headers. Review the service supervisor, provider and proxy for independent logging or retention. Keep Python, Caddy, the OS and dependencies maintained. These controls cannot make a website perfectly secure or act as antivirus on a visitor's device.

## Optional English grading

The school must approve a trusted HTTPS endpoint, what it receives, its retention practices and appropriate student notice or consent before enabling remote feedback. Set both `NEWAY_COACH_URL` and `NEWAY_COACH_TOKEN` in the Python service's private environment. Use a private secrets manager, keep credentials out of Git and browser files, and restart the service. The URL must be HTTPS with a fixed path, without credentials, query or fragment. The private bearer token must be 16 to 2,048 visible ASCII characters. Leave both unset to disable. No generic public proxy, question database, image upload or web search is exposed by this service.

- A same-origin GET of `/api/session` returns a session-bound CSRF token and a boolean `coach`. The signed HttpOnly cookie lasts at most four hours. Restarting the process invalidates previous cookies.
- A same-origin POST to `/api/coach` requires the session cookie, matching Origin and `X-Neway-CSRF`, UTF-8 application/json, and a declared body of 1 to 16,000 bytes. The server sends only the validated fields as JSON to the fixed endpoint using HTTPS POST and a server-side Authorization bearer header. No browser cookies, IP, identity or notes are forwarded.
- The service permits 60 session requests and 10 coaching requests per IP per minute, with at most four concurrent upstream requests. SQLite stores only short-lived pseudonymous client keys, route names, minute buckets and counts. The default file is `~/.neway/limits.sqlite3`. Override with `--db` outside the website. Use one Python instance per site. Restarting it rotates the pseudonym secret.
- A provider gets this exact shape. Grade is an integer from 1 to 12. Subject must be English. Locale is en or en with a two-letter region. Sentence is limited to 1,000 UTF-16 units and task to 1,500.

```json
{"sentence":"She go to school.","task":"Explain a classmate's usual day.","grade":4,"subject":"English","locale":"en"}
```

- The provider returns status 200, Content-Type application/json and only these fields. Use a real boolean, a nonempty corrected sentence of at most 1,200 UTF-16 units and a nonempty explanation of at most 650. Both strings must be single lines of plain text without angle brackets, tabs or control characters.

```json
{"accepted":false,"corrected":"She goes to school.","explanation":"Use goes with she in the simple present."}
```

The server rejects redirects, duplicate keys, additional fields, invalid UTF-8, mismatched types and responses over 16,000 bytes. It returns 429 on rate limits, 502 on provider format errors, 503 when unavailable and 504 at the four-second upstream deadline. The app can keep running the built-in exercises on all of these paths. A successful request tests the connection and schema only. Have a teacher check the provider's feedback quality before release.
