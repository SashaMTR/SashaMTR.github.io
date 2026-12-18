#!/usr/bin/env python3
"""Fait grandir le cerveau public (brain-data.json) tout seul.

Sources :
  - GitHub public de SashaMTR  -> nouveaux projets, langue, derniere activite
  - fichiers de memoire locales -> veille privee (jamais publiee)

Le script ne publie JAMAIS le contenu de la memoire : il s'en sert seulement
pour ecrire une veille privee dans ~/.local/share/brain/veille.md, que
l'assistant lit pour proposer de vrais neurones (descriptions FR/EN).

Usage :
  brain-sync.py                # met a jour brain-data.json en local
  brain-sync.py --add-new      # + cree un neurone pour chaque nouveau depot public
  brain-sync.py --publish      # + commit et push si le graphe a change
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import urllib.error
import urllib.request
from datetime import date, datetime, timezone
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
# Source unique : le prototype prive. Les pages publiques en sont generees
# par tools/brain-build.py, on ne duplique donc plus de brain-data.json.
BRAIN = REPO.parent / "labo-brain" / "index.html"
DATA_RE = re.compile(r"const DATA = (\{.*?\});", re.S)
GH_USER = "SashaMTR"
HOME = Path.home()
MEM_DIR = HOME / ".local/share/opencode/files/memory"
SESS_DIR = HOME / ".local/share/session-rotator"
PRIVATE = HOME / ".local/share/brain"
VEILLE = PRIVATE / "veille.md"
STATE = PRIVATE / "state.json"

MEM_FILES = [
    MEM_DIR / "user.md",
    MEM_DIR / "preferences.md",
    HOME / ".config/opencode/skills-off/comprendre-sasha/apprentissages.md",
    SESS_DIR / "memoire.md",
]


def log(msg: str) -> None:
    print(f"[brain-sync] {msg}", flush=True)


def load_data() -> dict:
    m = DATA_RE.search(BRAIN.read_text(encoding="utf-8"))
    if not m:
        sys.exit("DATA introuvable dans labo-brain/index.html")
    return json.loads(m.group(1))


def save_data(data: dict) -> None:
    """Ecrit le bloc DATA dans le prototype (une seule source de verite)."""
    html = BRAIN.read_text(encoding="utf-8")
    block = "const DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";"
    html = DATA_RE.sub(lambda _: block, html, count=1)
    BRAIN.write_text(html, encoding="utf-8")
    subprocess.run([sys.executable, str(REPO / "tools" / "brain-build.py")], check=True)


def gh_repos() -> list[dict]:
    url = f"https://api.github.com/users/{GH_USER}/repos?per_page=100&sort=pushed"
    req = urllib.request.Request(url, headers={"User-Agent": "brain-sync", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=25) as r:
        data = json.load(r)
    return [x for x in data if not x.get("fork")]


def repo_of(node: dict) -> str | None:
    if node.get("repo"):
        return node["repo"]
    for href, _ in node.get("links") or []:
        m = re.search(rf"github\.com/{GH_USER}/([^/#?]+)", href)
        if m:
            return m.group(1)
    return None


def load_state() -> dict:
    try:
        return json.loads(STATE.read_text())
    except Exception:
        return {"seen_repos": [], "mem_offsets": {}}


def save_state(state: dict) -> None:
    PRIVATE.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps(state, indent=1) + "\n")


def memory_digest(state: dict) -> list[str]:
    """Retourne les nouvelles lignes datees de la memoire depuis le dernier passage."""
    fresh: list[str] = []
    offsets = state.setdefault("mem_offsets", {})
    for f in MEM_FILES:
        if not f.exists():
            continue
        text = f.read_text(errors="replace").splitlines()
        prev = offsets.get(str(f), 0)
        if len(text) < prev:  # fichier reecrit
            prev = 0
        for line in text[prev:]:
            if re.match(r"^\s*[-*]?\s*(20\d\d-\d\d-\d\d|\d\d/\d\d)", line) and len(line.strip()) > 25:
                fresh.append(f"{f.name}: {line.strip()[:200]}")
        offsets[str(f)] = len(text)
    return fresh


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--add-new", action="store_true", help="creer un neurone pour chaque depot public inconnu")
    ap.add_argument("--publish", action="store_true", help="commit + push si le graphe change")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    data = load_data()
    nodes: list[dict] = data["nodes"]
    links: list[list[str]] = data["links"]
    by_repo = {r: n for n in nodes if (r := repo_of(n))}
    ids = {n["id"] for n in nodes}
    state = load_state()
    changed = False
    notes: list[str] = []

    # 1. activite des depots publics
    try:
        repos = gh_repos()
    except (urllib.error.URLError, TimeoutError, ValueError) as exc:
        log(f"GitHub injoignable ({exc}) — on garde les dates existantes")
        repos = []

    for r in repos:
        name, pushed = r["name"], r["pushed_at"][:10]
        node = by_repo.get(name)
        if node:
            if node.get("updated") != pushed:
                node["updated"] = pushed
                changed = True
            if not node.get("repo"):
                node["repo"] = name
                changed = True
            continue
        notes.append(f"depot public sans neurone : {name} ({r.get('language') or '?'}, {pushed})")
        if not args.add_new:
            continue
        nid = slug(name)
        while nid in ids:
            nid += "-2"
        lang = r.get("language") or ""
        label = name
        lang_fr = f" en {lang}" if lang else ""
        nodes.append({
            "id": nid,
            "g": "projects",
            "label": {"fr": label, "en": label},
            "desc": {
                "fr": f"Depot public{lang_fr}, derniere activite le {pushed}.",
                "en": f"Public repository{(' in ' + lang) if lang else ''}, last activity {pushed}.",
            },
            "links": [[r["html_url"], "GitHub"]],
            "since": pushed,
            "updated": pushed,
            "tags": [t for t in [lang, "GitHub"] if t],
            "repo": name,
            "auto": True,
        })
        ids.add(nid)
        links.append(["sasha", nid])
        changed = True
        log(f"nouveau neurone : {nid}")

    # 2. veille memoire (privee)
    fresh = memory_digest(state)
    PRIVATE.mkdir(parents=True, exist_ok=True)
    if fresh or notes:
        with VEILLE.open("a") as fh:
            fh.write(f"\n## {datetime.now(timezone.utc).astimezone():%Y-%m-%d %H:%M}\n")
            for line in fresh:
                fh.write(f"- memoire {line}\n")
            for line in notes:
                fh.write(f"- {line}\n")
        log(f"veille privee : {len(fresh)} extraits memoire, {len(notes)} notes")

    # 3. ecriture
    if changed:
        data["updated"] = date.today().isoformat()
        if not args.dry_run:
            save_data(data)
        log(f"graphe : {len(nodes)} neurones, {len(links)} liens -> {data['updated']}")
    else:
        log("graphe inchange")

    if not args.dry_run:
        save_state(state)

    # 4. publication
    if changed and args.publish and not args.dry_run:
        subprocess.run(["git", "-C", str(REPO), "add", "cerveau.html", "en/brain.html"], check=True)
        msg = f"Brain: sync {len(nodes)} neurons"
        subprocess.run(["git", "-C", str(REPO), "commit", "-q", "-m", msg], check=True)
        subprocess.run(["git", "-C", str(REPO), "push", "-q", "origin", "HEAD:main"], check=True)
        log("pousse sur GitHub")
    return 0


if __name__ == "__main__":
    sys.exit(main())
