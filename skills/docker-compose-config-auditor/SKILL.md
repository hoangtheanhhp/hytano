---
name: docker-compose-config-auditor
description: Audits a Docker Compose file before it goes to a server: literal secrets, unpinned images, databases published to the internet, host port clashes, Docker socket and privileged mounts, depends_on without healthchecks, missing restart and memory limits. Stdlib Python.
---

# Docker Compose Config Auditor

Use this skill when someone is about to run a `compose.yaml` (or `docker-compose.yml`) on a VPS, a home
server or a staging box and wants to know what could go wrong: a database reachable from the internet, a
password committed in plain text, `latest` images that change under them, two services fighting for one
port, a container that can take over the host through the Docker socket, or an app that starts before its
database is ready and crash-loops. These problems are easy to miss in a file that grew one service at a time.

The script `scripts/compose_audit.py` (Python 3.8+, stdlib only) reads the compose file and prints a
per-service table, findings `C01`-`C13` with a concrete fix for each, and a verdict. It never changes the
file, never runs Docker and never contacts a registry.

## Inputs

- **A compose file as JSON** (works everywhere, stdlib only). Create it with
  `docker compose config --no-interpolate --format json > compose.json`. Keep `--no-interpolate`:
  without it Compose substitutes `${VAR}` values from the environment and every secret looks literal.
- **A compose file as YAML** works directly when PyYAML is installed (`pip install pyyaml`); otherwise the
  script stops with the conversion command above (exit 2).
- Ask the user where the stack runs (public VPS, private network, laptop) and which services must be
  reachable from outside; a published port is only a problem when the host is reachable.

## Workflow

1. **Get the file in shape**: run `docker compose config --no-interpolate` once; if Compose itself errors,
   fix that first (the audit also reports undeclared volumes, secrets and unknown dependencies as `C12`).
2. **Run the audit**: `python3 scripts/compose_audit.py compose.yaml` (or `compose.json`).
3. **Fix high findings first** (verdict "block"): `C02` literal secrets, `C03` Docker socket, privileged
   mode or dangerous capabilities, `C04` databases on all interfaces, `C05` host port clashes,
   `C06` high (waiting for a healthy service that has no healthcheck), `C10` sensitive host paths,
   `C12` broken references. See `references/compose-security-checklist.md`.
4. **Then medium**: `C01` unpinned images, `C06` medium (start order only), `C09` host networking.
   See `references/healthchecks-and-startup-order.md` for healthcheck patterns per database.
5. **Print a checklist** with `--export fixes` and work through it service by service.
6. **Rerun** until the verdict is "ok" (only low findings left, such as memory limits on a dev tool).
7. **Write the summary** with `templates/compose-audit-report.md` for the pull request or the ops log.

Options: `--format text|md|json`, `--export fixes`, `--fail-on high|medium|low|none` (exit 1 when a
finding is at or above the level; default high, useful in CI), `--self-test` (24 built-in checks).

## Findings

| Code | Severity | Meaning |
|---|---|---|
| C01 | medium | Image without a tag or with `latest` (skipped for services that build their own image) |
| C02 | high | Variable named like a secret (PASSWORD, SECRET, TOKEN, API_KEY ...) with a literal value |
| C03 | high | `privileged: true`, `cap_add` ALL/SYS_ADMIN/NET_ADMIN/SYS_PTRACE, or the Docker socket mounted |
| C04 | high | A database or cache port (5432, 3306, 27017, 6379, 9200 ...) published on all interfaces |
| C05 | high | Two services publish the same host port and protocol |
| C06 | high / medium | Waits for `service_healthy` on a service without healthcheck (high); short `depends_on` on a database (medium) |
| C07 | low | Long-running service without a restart policy |
| C08 | low | No memory limit |
| C09 | medium | `network_mode: host` |
| C10 | high / medium | Sensitive host path bind-mounted (`/`, `/etc`, `/root`, `/home`, `/proc` ... or `.ssh`, `.aws`, `.kube`); medium when read-only |
| C11 | low | `container_name` set (blocks scaling, clashes between projects) |
| C12 | high | Undeclared named volume or secret, `depends_on` an unknown service, no image and no build |
| C13 | low | Service with ports or a database image but no healthcheck |

Verdict: any high = "block: fix high findings before deploying", any medium = "fix soon", otherwise "ok".

## Example

`examples/compose.yaml` is a fictional bookshop stack (web, worker, Postgres, Redis, Adminer, Watchtower,
a backup job). The audit reports 7 services, 9 high, 6 medium and 16 low findings, verdict "block": two
literal secrets, the Docker socket, Postgres and Redis on all interfaces, web and Adminer both on host port
8080, a worker waiting for a database healthcheck that does not exist, `/` mounted into the backup job
and an undeclared `backups` volume. `examples/compose.fixed.yaml` is the same stack after the fixes:
0 high, 0 medium, 2 low, verdict "ok". `examples/compose.json` is the original as JSON for machines
without PyYAML.

## Rules for the assistant

- Quote findings and counts exactly as the script prints them; do not invent extra findings.
- A finding is a prompt to check, not proof of an incident: a published database port on a laptop is
  fine, on a public VPS it is urgent. Ask where the stack runs before ranking.
- Never print, repeat or "fix" a real secret value from the user's file in your answer; refer to the
  variable name only, and tell the user to rotate any secret that was committed to git.
- Do not suggest `privileged` or the Docker socket as a quick fix for permission errors.
- Pin versions the user actually runs (check `docker image ls` or the current deployment); do not guess
  version numbers.

## Files

- `scripts/compose_audit.py` - the auditor (`--self-test` runs 24 built-in checks).
- `references/compose-security-checklist.md` - secrets, ports, privileges, mounts and images.
- `references/healthchecks-and-startup-order.md` - healthchecks per service type, `depends_on` conditions,
  restart policies and limits.
- `templates/compose-audit-report.md` - summary for a pull request or ops log.
- `examples/compose.yaml`, `examples/compose.json`, `examples/compose.fixed.yaml` - fictional demo stack.