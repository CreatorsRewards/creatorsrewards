#!/usr/bin/env python3
"""repomap: inventory | which FILE... | check [--all | BASE_REF]"""
import collections, fnmatch, pathlib, re, subprocess, sys

MAP = pathlib.Path("docs/ai/map")
CROSS = ("gaps.md", "bugs.md")   # looked up line by line, never loaded whole
IGNORE = ("docs/*", ".*", "*.md", "*.lock", "*-lock.*", "scripts/repomap.py")
MAX_LINES = 150

def git(*args):
    out = subprocess.run(["git", "-c", "core.quotepath=off", *args],
                         capture_output=True, text=True, check=True).stdout
    return out.splitlines()

def hit(path, patterns):
    return any(fnmatch.fnmatchcase(path, p) for p in patterns)

def shards():
    found = {}
    for f in sorted(MAP.glob("*.md")):
        m = re.search(r"^covers:(.*)$", f.read_text(encoding="utf-8"), re.M)
        found[f] = [p.strip() for p in m.group(1).split(",") if p.strip()] if m else []
    return found

def inventory():
    files = git("ls-files")
    print(f"tracked files: {len(files)}")
    dirs = collections.Counter("/".join(f.split("/")[:-1][:2]) or "." for f in files)
    print("\n## folders")
    for d, n in dirs.most_common(30):
        print(f"{n:6} {d}")
    names = ("package.json", "pyproject.toml", "requirements.txt", "go.mod",
             "Cargo.toml", "composer.json", "pubspec.yaml", "Dockerfile")
    print("\n## manifests")
    for f in files:
        if f.split("/")[-1] in names:
            print(f)
    print("\n## TODO/FIXME (first 40)")
    r = subprocess.run(["git", "grep", "-nIE", "TODO|FIXME|HACK|not implemented", "--",
                        ".", ":!scripts/repomap.py", ":!docs", ":!.agents"],
                       capture_output=True, text=True)
    print("\n".join(l[:160] for l in r.stdout.splitlines()[:40]))

def which(paths):
    found = shards()
    for path in paths:
        print(f"{path}:")
        for f, pats in found.items():
            if hit(path, pats):
                print(f"  read {f}")
        for name in CROSS:
            f = MAP / name
            if f.exists():
                for line in f.read_text(encoding="utf-8").splitlines():
                    if path in line:
                        print(f"  {name}: {line.strip()}")

def check(arg=None):
    found, errors = shards(), []
    if arg == "--all":
        changed = git("ls-files")
    else:
        rng = [f"{arg}...HEAD"] if arg else ["--cached"]
        changed = git("diff", "--name-only", "--diff-filter=ACMR", *rng)
    review = collections.defaultdict(list)
    for path in changed:
        if hit(path, IGNORE):
            continue
        owners = [f for f, pats in found.items() if hit(path, pats)]
        if not owners:
            errors.append(f"unmapped file: {path} (add it to a shard's covers:)")
        for f in owners:
            review[f].append(path)
    for f in found:
        text = f.read_text(encoding="utf-8")
        if len(text.splitlines()) > MAX_LINES:
            errors.append(f"{f}: over {MAX_LINES} lines, split it")
        for ref in re.findall(r"`(\w@.\-\[\]+(?:/\w@.\-\[\]+)+\.\w+)(?::\d+)?`", text):
            if not pathlib.Path(ref).exists():
                errors.append(f"{f}: points to missing file {ref}")
    for f, paths in review.items():
        print(f"review {f} (changed: {', '.join(paths[:3])})")
    for e in errors:
        print("ERROR", e)
    sys.exit(1 if errors else 0)

if __name__ == "__main__":
    cmd, args = (sys.argv[1] if len(sys.argv) > 1 else ""), sys.argv[2:]
    if cmd == "inventory": inventory()
    elif cmd == "which" and args: which(args)
    elif cmd == "check": check(*args[:1])
    else: sys.exit(__doc__)
