#!/usr/bin/env python3
"""compose_audit.py - audit a Docker Compose file for security, reliability and portability problems.

Reads a compose file as JSON (stdlib only), or as YAML when PyYAML is installed. Without PyYAML, convert first:
    docker compose config --no-interpolate --format json > compose.json
(--no-interpolate keeps ${VAR} references, so secrets coming from the environment are not mistaken for literals.)

Usage:
    python3 compose_audit.py compose.json [--format text|md|json] [--fail-on high|medium|low|none]
    python3 compose_audit.py compose.yaml --export fixes      # checklist of fixes per service
    python3 compose_audit.py --self-test
Exit codes: 0 ok, 1 findings at or above --fail-on (default high), 2 input error.
Never modifies the compose file and never talks to Docker.
"""
import argparse, json, os, re, sys

SEV_ORDER = {"high": 3, "medium": 2, "low": 1}
DB_PORTS = {5432: "PostgreSQL", 3306: "MySQL/MariaDB", 27017: "MongoDB", 6379: "Redis", 9200: "Elasticsearch",
            11211: "Memcached", 5984: "CouchDB", 1433: "SQL Server", 9042: "Cassandra", 2375: "Docker API"}
SECRET_KEY = re.compile(r"(PASSWORD|PASSWD|SECRET|TOKEN|API_?KEY|PRIVATE_?KEY|ACCESS_?KEY|CREDENTIALS?)", re.I)
SENSITIVE_HOST = ("/", "/etc", "/root", "/home", "/var/run", "/proc", "/sys", "/boot")
LONG_RUNNING_HINT = re.compile(r"(postgres|mysql|mariadb|mongo|redis|nginx|caddy|traefik|rabbitmq|kafka|elastic|web|api|app|worker)", re.I)

class InputError(Exception):
    pass

def load(path):
    if not os.path.isfile(path):
        raise InputError("no such file: %s" % path)
    text = open(path, encoding="utf-8").read()
    if path.endswith((".yml", ".yaml")):
        if os.environ.get("COMPOSE_AUDIT_NO_YAML"):
            yaml = None
        else:
            try:
                import yaml  # optional
            except ImportError:
                yaml = None
        if yaml is None:
            raise InputError("PyYAML is not installed; run: docker compose config --no-interpolate --format json > compose.json")
        try:
            data = yaml.safe_load(text)
        except Exception as e:
            raise InputError("YAML parse error: %s" % e)
    else:
        try:
            data = json.loads(text)
        except json.JSONDecodeError as e:
            raise InputError("JSON parse error: %s" % e)
    if not isinstance(data, dict) or not isinstance(data.get("services"), dict) or not data["services"]:
        raise InputError("no 'services' mapping found")
    return data

def as_list(v):
    if v is None:
        return []
    return v if isinstance(v, list) else [v]

def env_items(svc):
    env = svc.get("environment")
    if isinstance(env, dict):
        return [(k, "" if v is None else str(v)) for k, v in env.items()]
    out = []
    for e in as_list(env):
        k, _, v = str(e).partition("=")
        out.append((k, v if "=" in str(e) else ""))
    return out

def parse_ports(svc):
    """Return list of (host_ip, host_port or None, container_port, protocol, raw)."""
    out = []
    for p in as_list(svc.get("ports")):
        if isinstance(p, dict):
            pub = p.get("published")
            out.append((p.get("host_ip") or "0.0.0.0", str(pub) if pub not in (None, "") else None,
                        str(p.get("target")), p.get("protocol") or "tcp", json.dumps(p, sort_keys=True)))
            continue
        raw = str(p)
        spec, _, proto = raw.partition("/")
        parts = spec.rsplit(":", 2) if spec.count(":") <= 2 else None
        if parts is None:  # IPv6 host ip like [::1]:5432:5432
            m = re.match(r"^\[(.+)\]:(\d[\d-]*):(\d[\d-]*)$", spec)
            parts = [m.group(1), m.group(2), m.group(3)] if m else [spec]
        if len(parts) == 1:
            out.append(("0.0.0.0", None, parts[0], proto or "tcp", raw))
        elif len(parts) == 2:
            out.append(("0.0.0.0", parts[0] or None, parts[1], proto or "tcp", raw))
        else:
            out.append((parts[0] or "0.0.0.0", parts[1] or None, parts[2], proto or "tcp", raw))
    return out

def expand(port):
    if port is None:
        return []
    a, _, b = str(port).partition("-")
    try:
        lo, hi = int(a), int(b or a)
    except ValueError:
        return []
    return list(range(lo, hi + 1))

def volume_sources(svc):
    out = []
    for v in as_list(svc.get("volumes")):
        if isinstance(v, dict):
            out.append((v.get("type", "volume"), str(v.get("source") or ""), str(v.get("target") or ""), bool(v.get("read_only"))))
        else:
            parts = str(v).split(":")
            if len(parts) == 1:
                out.append(("volume", "", parts[0], False))
            else:
                src, tgt = parts[0], parts[1]
                mode = parts[2] if len(parts) > 2 else ""
                typ = "bind" if src.startswith(("/", ".", "~", "$")) else "volume"
                out.append((typ, src, tgt, "ro" in mode.split(",")))
    return out

def image_tag(image):
    if not image:
        return None, None
    if "@sha256:" in image:
        return image, "digest"
    last = image.rsplit("/", 1)[-1]
    if ":" in last:
        return image, last.split(":", 1)[1]
    return image, ""

def audit(data):
    services = data["services"]
    top_vols = set((data.get("volumes") or {}).keys())
    top_secrets = set((data.get("secrets") or {}).keys())
    findings, rows = [], []
    def add(code, sev, svc, msg, fix):
        findings.append({"code": code, "severity": sev, "service": svc, "message": msg, "fix": fix})
    published = {}
    for name in sorted(services):
        svc = services[name] or {}
        image, tag = image_tag(svc.get("image"))
        # C01 image pinning
        if image and tag in ("", "latest") and not svc.get("build"):
            add("C01", "medium", name, "image %s is not pinned (%s)" % (image, "no tag" if tag == "" else "latest"),
                "pin a version tag (%s:<version>) or a digest" % image.split(":")[0])
        if not image and not svc.get("build"):
            add("C12", "high", name, "service has neither image nor build", "add an image or a build section")
        # C02 literal secrets in environment
        for k, v in env_items(svc):
            if SECRET_KEY.search(k) and v and not re.search(r"\$\{?[A-Za-z_]", v) and not k.upper().endswith("_FILE"):
                add("C02", "high", name, "literal secret in environment: %s" % k,
                    "move it to an env var reference (${%s}), an env_file outside git, or compose secrets" % k)
        # C03 privileged / docker socket / dangerous capabilities
        if svc.get("privileged"):
            add("C03", "high", name, "privileged: true gives the container full host access", "remove privileged; add only the capabilities it needs")
        caps = [str(c).upper() for c in as_list(svc.get("cap_add"))]
        for c in caps:
            if c in ("ALL", "SYS_ADMIN", "NET_ADMIN", "SYS_PTRACE"):
                add("C03", "high", name, "cap_add %s" % c, "drop the capability or document why it is required")
        vols = volume_sources(svc)
        for typ, src, tgt, ro in vols:
            if "docker.sock" in src:
                add("C03", "high", name, "Docker socket mounted (%s) = root on the host" % src,
                    "avoid mounting the socket; if unavoidable use a socket proxy with read-only API access")
            elif typ == "bind" and (src.rstrip("/") or "/") in SENSITIVE_HOST:
                add("C10", "high" if not ro else "medium", name, "sensitive host path bind-mounted: %s -> %s%s" % (src, tgt, " (ro)" if ro else ""),
                    "mount only the specific file or directory needed, read-only")
            elif typ == "bind" and re.search(r"/\.(ssh|aws|kube|docker|gnupg)(/|$)", src):
                add("C10", "high", name, "credentials directory bind-mounted: %s" % src, "use compose secrets or a dedicated read-only file")
            if typ == "volume" and src and not src.startswith(("/", ".", "~", "$")) and src not in top_vols:
                add("C12", "high", name, "named volume '%s' is not declared under top-level volumes" % src, "declare it under volumes:")
        for s in as_list(svc.get("secrets")):
            sname = s.get("source") if isinstance(s, dict) else str(s)
            if sname not in top_secrets:
                add("C12", "high", name, "secret '%s' is not declared under top-level secrets" % sname, "declare it under secrets:")
        # C09 host network
        if svc.get("network_mode") == "host":
            add("C09", "medium", name, "network_mode: host bypasses port mapping and network isolation", "use a bridge network and publish only the needed ports")
        # C04 / C05 ports
        for host_ip, host_port, cport, proto, raw in parse_ports(svc):
            public = host_ip in ("0.0.0.0", "::", "")
            cports = expand(cport)
            for cp in cports[:1]:
                if cp in DB_PORTS and host_port and public:
                    add("C04", "high", name, "%s port %s published on all interfaces (%s)" % (DB_PORTS[cp], host_port, raw),
                        "drop the ports entry (services reach it on the internal network) or bind to 127.0.0.1")
            for hp in expand(host_port):
                published.setdefault((hp, proto), []).append((name, host_ip))
        # C06 dependencies
        dep = svc.get("depends_on")
        deps = dep.items() if isinstance(dep, dict) else [(d, None) for d in as_list(dep)]
        for d, cond in deps:
            if d not in services:
                add("C12", "high", name, "depends_on unknown service '%s'" % d, "fix the service name")
                continue
            c = (cond or {}).get("condition") if isinstance(cond, dict) else None
            target = services[d] or {}
            if c == "service_healthy" and not target.get("healthcheck"):
                add("C06", "high", name, "waits for %s to be healthy but %s has no healthcheck" % (d, d), "add a healthcheck to %s" % d)
            elif c is None and LONG_RUNNING_HINT.search(str(target.get("image") or d)) and re.search(r"(postgres|mysql|mariadb|mongo|redis|rabbitmq|kafka|elastic)", str(target.get("image") or d), re.I):
                add("C06", "medium", name, "depends_on %s only orders startup; %s may start before %s is ready" % (d, name, d),
                    "use depends_on with condition: service_healthy and a healthcheck on %s" % d)
        # C07 restart policy, C08 memory limit, C11 container_name
        long_running = bool(svc.get("ports")) or LONG_RUNNING_HINT.search(str(svc.get("image") or name))
        restart = svc.get("restart") or ((svc.get("deploy") or {}).get("restart_policy") or {}).get("condition")
        if long_running and not restart:
            add("C07", "low", name, "no restart policy", "add restart: unless-stopped (or on-failure for jobs)")
        mem = svc.get("mem_limit") or (((svc.get("deploy") or {}).get("resources") or {}).get("limits") or {}).get("memory")
        if not mem:
            add("C08", "low", name, "no memory limit", "set deploy.resources.limits.memory (or mem_limit)")
        if svc.get("container_name"):
            add("C11", "low", name, "container_name %s prevents scaling and clashes across projects" % svc["container_name"], "remove container_name unless a tool needs it")
        if long_running and not svc.get("healthcheck") and (svc.get("ports") or re.search(r"(postgres|mysql|mariadb|mongo|redis)", str(svc.get("image") or ""), re.I)):
            add("C13", "low", name, "no healthcheck", "add a healthcheck so restarts and depends_on conditions work")
        rows.append({"service": name, "image": image or "(build)", "ports": [r[4] for r in parse_ports(svc)],
                     "restart": restart or "-", "healthcheck": bool(svc.get("healthcheck")), "memory": mem or "-"})
    for (hp, proto), users in sorted(published.items()):
        names = sorted({u[0] for u in users})
        ips = {u[1] for u in users}
        if len(users) > 1 and (len(ips) == 1 or ips & {"0.0.0.0", "::", ""}):
            add("C05", "high", ", ".join(names), "host port %s/%s published by %s" % (hp, proto, " and ".join(names)),
                "give each service its own host port")
    findings.sort(key=lambda f: (-SEV_ORDER[f["severity"]], f["code"], f["service"]))
    counts = {s: sum(1 for f in findings if f["severity"] == s) for s in SEV_ORDER}
    verdict = "block: fix high findings before deploying" if counts["high"] else (
        "fix soon: medium findings" if counts["medium"] else "ok: only low or no findings")
    return {"services": rows, "findings": findings, "summary": dict(counts, services=len(rows), verdict=verdict)}

def render(res, fmt, path):
    if fmt == "json":
        return json.dumps(res, indent=2)
    s = res["summary"]
    md = fmt == "md"
    L = [("# Compose audit: %s" if md else "Compose audit: %s") % path, ""]
    L.append("Services %d | high %d | medium %d | low %d | verdict: %s" % (s["services"], s["high"], s["medium"], s["low"], s["verdict"]))
    L.append("")
    L.append("## Services" if md else "Services:")
    if md:
        L += ["| Service | Image | Ports | Restart | Healthcheck | Memory |", "|---|---|---|---|---|---|"]
    for r in res["services"]:
        cells = (r["service"], r["image"], ", ".join(r["ports"]) or "-", r["restart"], "yes" if r["healthcheck"] else "no", r["memory"])
        L.append("| %s |" % " | ".join(cells) if md else "  %-10s %-30s ports=%-24s restart=%-15s health=%-3s mem=%s" % cells)
    L.append("")
    L.append("## Findings" if md else "Findings:")
    for f in res["findings"]:
        line = "%s %-6s [%s] %s -> %s" % (f["code"], f["severity"], f["service"], f["message"], f["fix"])
        L.append(("- " + line) if md else "  " + line)
    if not res["findings"]:
        L.append("  none")
    return "\n".join(L)

def export_fixes(res):
    by = {}
    for f in res["findings"]:
        by.setdefault(f["service"], []).append(f)
    L = ["Fix checklist (highest severity first):"]
    for svc in sorted(by, key=lambda k: -max(SEV_ORDER[f["severity"]] for f in by[k])):
        L.append("[%s]" % svc)
        for f in by[svc]:
            L.append("  [ ] %s (%s, %s)" % (f["fix"], f["code"], f["severity"]))
    return "\n".join(L)

def self_test():
    ok = True
    def check(name, cond):
        nonlocal ok
        print(("PASS " if cond else "FAIL ") + name)
        ok = ok and bool(cond)
    data = {"services": {
        "web": {"image": "shop/web:1.4.2", "ports": ["8080:80"], "depends_on": ["db"], "environment": {"DB_PASSWORD": "hunter2", "API_KEY": "${API_KEY}"}},
        "db": {"image": "postgres", "ports": ["5432:5432"], "volumes": ["pgdata:/var/lib/postgresql/data"]},
        "admin": {"image": "adminer:latest", "ports": [{"target": 8080, "published": "8080", "protocol": "tcp"}]},
        "local": {"image": "redis:7.2", "ports": ["127.0.0.1:6379:6379"], "restart": "unless-stopped", "deploy": {"resources": {"limits": {"memory": "256m"}}}, "healthcheck": {"test": ["CMD", "redis-cli", "ping"]}},
        "agent": {"image": "tool/agent:2", "volumes": ["/var/run/docker.sock:/var/run/docker.sock", "/etc:/host/etc:ro"], "privileged": True, "network_mode": "host"},
        "job": {"build": ".", "depends_on": {"local": {"condition": "service_healthy"}, "ghost": {"condition": "service_started"}}, "secrets": ["nope"]}},
        "volumes": {}}
    r = audit(data); codes = [(f["code"], f["service"]) for f in r["findings"]]
    check("C02 literal DB_PASSWORD flagged", ("C02", "web") in codes)
    check("C02 ${API_KEY} reference not flagged", sum(1 for f in r["findings"] if f["code"] == "C02") == 1)
    check("C01 postgres without tag", ("C01", "db") in codes)
    check("C01 adminer:latest", ("C01", "admin") in codes)
    check("C01 pinned web not flagged", ("C01", "web") not in codes)
    check("C04 postgres on all interfaces", ("C04", "db") in codes)
    check("C04 redis on 127.0.0.1 not flagged", ("C04", "local") not in codes)
    check("C05 port 8080 conflict web/admin", ("C05", "admin, web") in codes)
    check("C03 docker socket", any(f["code"] == "C03" and "socket" in f["message"] for f in r["findings"]))
    check("C03 privileged", any(f["code"] == "C03" and "privileged" in f["message"] for f in r["findings"]))
    check("C10 /etc ro is medium", any(f["code"] == "C10" and f["severity"] == "medium" for f in r["findings"]))
    check("C09 host network", ("C09", "agent") in codes)
    check("C06 short depends_on db is medium", any(f["code"] == "C06" and f["service"] == "web" and f["severity"] == "medium" for f in r["findings"]))
    check("C06 healthy wait on service with healthcheck not flagged", not any(f["code"] == "C06" and f["service"] == "job" for f in r["findings"]))
    check("C12 unknown dependency ghost", any(f["code"] == "C12" and "ghost" in f["message"] for f in r["findings"]))
    check("C12 undeclared volume pgdata", any(f["code"] == "C12" and "pgdata" in f["message"] for f in r["findings"]))
    check("C12 undeclared secret", any(f["code"] == "C12" and "nope" in f["message"] for f in r["findings"]))
    check("C08 no memory on web, not on local", ("C08", "web") in codes and ("C08", "local") not in codes)
    check("C07 restart missing on db", ("C07", "db") in codes)
    check("verdict block", r["summary"]["verdict"].startswith("block"))
    data2 = {"services": {"a": {"image": "x/y:1", "depends_on": {"b": {"condition": "service_healthy"}}}, "b": {"image": "x/z:1"}}}
    check("C06 healthy wait without healthcheck is high", any(f["code"] == "C06" and f["severity"] == "high" for f in audit(data2)["findings"]))
    check("IPv6 port parse", parse_ports({"ports": ["[::1]:5432:5432"]})[0][:3] == ("::1", "5432", "5432"))
    check("port range expand", expand("8000-8002") == [8000, 8001, 8002])
    try:
        load("/nonexistent/compose.json"); check("missing file raises", False)
    except InputError:
        check("missing file raises", True)
    return 0 if ok else 1

def main(argv=None):
    ap = argparse.ArgumentParser(description="Audit a Docker Compose file (JSON, or YAML with PyYAML).")
    ap.add_argument("file", nargs="?")
    ap.add_argument("--format", choices=["text", "md", "json"], default="text")
    ap.add_argument("--export", choices=["fixes"])
    ap.add_argument("--fail-on", choices=["high", "medium", "low", "none"], default="high")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not a.file:
        ap.print_usage(sys.stderr); return 2
    try:
        res = audit(load(a.file))
    except InputError as e:
        print("error: %s" % e, file=sys.stderr); return 2
    print(export_fixes(res) if a.export == "fixes" else render(res, a.format, a.file))
    if a.fail_on != "none" and any(SEV_ORDER[f["severity"]] >= SEV_ORDER[a.fail_on] for f in res["findings"]):
        return 1
    return 0

if __name__ == "__main__":
    sys.exit(main())