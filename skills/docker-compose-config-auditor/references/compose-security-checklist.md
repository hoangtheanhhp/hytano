# Compose security checklist

Work through this list for every stack that runs on a machine other people can reach.

## Secrets (C02)

- Never write passwords, tokens or API keys as literal values in `environment:`. Use a reference such as
  `${POSTGRES_PASSWORD}` and keep the value in a `.env` file that is listed in `.gitignore`, in the CI
  secret store, or in Compose `secrets:` (mounted as files under `/run/secrets/`).
- Many official images accept `*_FILE` variables (for example `POSTGRES_PASSWORD_FILE`) that read the
  secret from a file; prefer them together with `secrets:`.
- If a literal secret was ever committed, assume it is leaked: rotate it first, then clean the file.
  Removing it from the latest commit does not remove it from git history.
- `docker compose config` without `--no-interpolate` prints substituted values: never paste that output
  into tickets or chats.

## Published ports (C04, C05)

- Services on the same Compose network reach each other by service name (`db:5432`) without any `ports:`
  entry. Publish only what must be reached from outside the host.
- `"5432:5432"` binds to all interfaces (0.0.0.0), and Docker's own firewall rules usually bypass host
  firewalls such as ufw. If you need local access, bind to loopback: `"127.0.0.1:5432:5432"`.
- Each host port and protocol can be used by one service only; a clash makes the second service fail to
  start. Pick distinct host ports (`8081:8080`).
- Admin tools (Adminer, pgAdmin, Redis Commander) belong behind loopback, a VPN or a `profiles:` entry so
  they do not start by default.

## Privileges and mounts (C03, C10, C09)

- Mounting `/var/run/docker.sock` gives the container full control of Docker and therefore root on the
  host. Tools that need it (auto-updaters, reverse proxies with auto-discovery) should get a read-only
  socket proxy that exposes only the API calls they use.
- `privileged: true` and capabilities like `SYS_ADMIN` disable most isolation. Find the specific
  capability or device the image needs and add only that.
- Bind-mount the exact directory or file needed, read-only (`:ro`) when possible. Never mount `/`,
  `/etc`, `/root`, `/home` or credential directories such as `~/.ssh`, `~/.aws` or `~/.kube`.
- `network_mode: host` removes network isolation and makes every listening port public; use the default
  bridge network unless you have measured a need.

## Images (C01)

- `latest` or no tag means a different image after the next pull, often a new major version (a database
  major upgrade can refuse to start on old data). Pin the version you run, for example `postgres:16.4`, or
  a digest (`image@sha256:...`) for full reproducibility, and update on purpose.
- Prefer official or verified publisher images and check how recently they were updated.

## Before deploying

- Run `docker compose config --no-interpolate` (syntax and references) and the audit.
- Check what is listening from outside: `ss -tlnp` on the host and a port scan from another machine.
- Keep the compose file, `.env.example` (without values) and the audit summary in the repository.