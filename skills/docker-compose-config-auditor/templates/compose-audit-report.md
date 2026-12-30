# Compose audit summary: {{project}}

- File: {{path}} ({{services}} services)
- Where it runs: {{environment}} (public VPS / private network / laptop)
- Audit date: {{date}} | tool: compose_audit.py
- Verdict: {{verdict}} | high {{high}} | medium {{medium}} | low {{low}}

## Must fix before deploying (high)

| Code | Service | Problem | Fix | Owner | Done |
|---|---|---|---|---|---|
| {{code}} | {{service}} | {{message}} | {{fix}} | {{owner}} | [ ] |

## Fix soon (medium)

| Code | Service | Problem | Fix | Owner | Done |
|---|---|---|---|---|---|
| {{code}} | {{service}} | {{message}} | {{fix}} | {{owner}} | [ ] |

## Accepted for now (low, with reason)

- {{code}} {{service}}: {{reason it is acceptable here}}

## Secrets to rotate

- {{variable name only, never the value}} - committed in {{where}}, rotated on {{date}}

## Checks after the fixes

- [ ] `docker compose config --no-interpolate` passes
- [ ] audit rerun: verdict ok ({{low}} low accepted)
- [ ] only intended ports reachable from outside (`ss -tlnp`, external scan)
- [ ] all services healthy after `docker compose up -d` (`docker compose ps`)