# Healthchecks, startup order, restarts and limits

## Why `depends_on` alone is not enough (C06)

The short form `depends_on: [db]` only waits until the `db` container has started, not until Postgres
accepts connections. Apps then crash on the first query or run migrations against a database that is
still initialising. The long form waits for a healthy dependency:

```yaml
depends_on:
  db:
    condition: service_healthy
```

This only works when the dependency has a `healthcheck:`; without one, `docker compose up` fails with a "no healthcheck configured" error
(the audit reports this as C06 high).

## Healthcheck patterns (C13)

| Service | Test |
|---|---|
| PostgreSQL | `["CMD-SHELL", "pg_isready -U $${POSTGRES_USER}"]` |
| MySQL / MariaDB | `["CMD", "mysqladmin", "ping", "-h", "localhost"]` (MariaDB 11: `healthcheck.sh --connect`) |
| Redis | `["CMD", "redis-cli", "ping"]` |
| MongoDB | `["CMD", "mongosh", "--quiet", "--eval", "db.adminCommand('ping')"]` |
| HTTP app | `["CMD", "wget", "-qO-", "http://localhost:3000/healthz"]` (or `curl -f` if the image has curl) |

Typical timings: `interval: 10s`, `timeout: 5s`, `retries: 5`, and `start_period: 30s` for slow starters.
Make sure the tool used in the test exists in the image (many slim images have neither curl nor wget).
A health endpoint should check that the app can serve requests, but not call slow external services.

## Restart policies (C07)

- `unless-stopped` for long-running services (web, workers, databases, caches).
- `on-failure` for jobs that should retry after a crash but stay stopped after success.
- No policy for one-off tasks run with `docker compose run`.

A restart policy does not fix a crash loop; check `docker compose logs` when a service restarts often.

## Memory limits (C08)

Without a limit, one leaking container can push the whole host into swap or the kernel OOM killer, which
may kill the database instead of the leaking app. Set `deploy.resources.limits.memory` (honoured by
`docker compose` v2) or `mem_limit`, based on observed usage (`docker stats`) plus headroom. Databases also
need their own memory settings (for example Postgres `shared_buffers`) to fit inside the limit.

## container_name (C11)

Fixed container names break `docker compose up --scale` and clash when two projects on one host use the
same name. Compose already names containers `<project>-<service>-<n>`; refer to services by service name.