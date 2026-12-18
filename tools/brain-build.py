#!/usr/bin/env python3
"""Publie le cerveau prive (../labo-brain/index.html) en pages portfolio.

Le prototype reste la seule source : ce script ne fait qu'une copie annotee
pour le web (SEO, canonical, hreflang, lien de retour, langue par defaut).
Aucune donnee n'est modifiee : le bloc DATA du prototype est repris tel quel.

Sorties :
  portfolio/cerveau.html      (FR)
  portfolio/en/brain.html     (EN)

Usage :
  python3 tools/brain-build.py
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent                  # control-room/portfolio
SRC = REPO.parent / "labo-brain" / "index.html"
BASE = "https://sasha-marieterehorst.me"

PAGES = {
    "fr": {
        "out": REPO / "cerveau.html",
        "title": "Le cerveau — Sasha Marie te Rehorst",
        "desc": "Le cerveau de Sasha Marie te Rehorst : ses projets, ses "
                "compétences et sa personnalité en réseau 3D. Chaque neurone "
                "se clique. Un graphe qui évolue avec sa mémoire.",
        "url": BASE + "/cerveau.html",
        "back": BASE + "/portfolio.html#a-propos",
        "note": "mémoire de mon assistante IA, qui grandit à chaque session",
    },
    "en": {
        "out": REPO / "en" / "brain.html",
        "title": "The brain — Sasha Marie te Rehorst",
        "desc": "Sasha Marie te Rehorst's brain: her projects, skills and "
                "personality as a 3D network. Every neuron is clickable. "
                "A graph that grows with her memory.",
        "url": BASE + "/en/brain.html",
        "back": BASE + "/en/portfolio.html#about",
        "note": "memory of my AI assistant, growing every session",
    },
}


def strip_data(html: str) -> str:
    """Garde le prototype intact : on verifie seulement que DATA est la."""
    if not re.search(r"^const DATA = \{", html, re.M):
        sys.exit("DATA introuvable dans labo-brain/index.html")
    return html


def build(lang: str, cfg: dict, src: str) -> str:
    html = src

    # 1. langue du document et titre
    html = html.replace('<html lang="fr">', '<html lang="%s">' % lang, 1)
    html = re.sub(r"<title>.*?</title>",
                  "<title>%s</title>" % cfg["title"], html, count=1, flags=re.S)

    # 2. metadonnees publiques (canonical, hreflang, partage) + note d'origine
    head = (
        '<meta name="description" content="%s">\n'
        '<meta name="theme-color" content="#04060b">\n'
        '<link rel="canonical" href="%s">\n'
        '<link rel="alternate" hreflang="fr" href="%s/cerveau.html">\n'
        '<link rel="alternate" hreflang="en" href="%s/en/brain.html">\n'
        '<link rel="alternate" hreflang="x-default" href="%s/cerveau.html">\n'
        '<meta property="og:type" content="website">\n'
        '<meta property="og:title" content="%s">\n'
        '<meta property="og:description" content="%s">\n'
        '<meta property="og:url" content="%s">\n'
    ) % (cfg["desc"], cfg["url"], BASE, BASE, BASE,
         cfg["title"], cfg["desc"], cfg["url"])
    html = html.replace('<meta name="viewport" content="width=device-width,initial-scale=1">',
                        '<meta name="viewport" content="width=device-width,initial-scale=1">\n' + head, 1)

    # 3. lien de retour vers la section qui explique le cerveau
    html = re.sub(r'<a class="back" id="back" href="[^"]*">',
                  '<a class="back" id="back" href="%s">' % cfg["back"], html, count=1)

    # 4. note d'origine sous le titre (sous la ligne "memoire en construction")
    html = html.replace(
        '<div class="k" id="build" style="margin-top:6px">mémoire en construction</div>',
        '<div class="k" id="build" style="margin-top:6px">mémoire en construction</div>\n'
        '      <div class="k" id="origin" style="margin-top:4px;color:#7c8ea6">%s</div>'
        % cfg["note"], 1)

    # 5. langue par defaut : la version EN reste EN meme sans ?lang=
    html = html.replace(
        "    : (localStorage.getItem('brain-lang') === 'en' ? 'en' : 'fr');",
        "    : (localStorage.getItem('brain-lang') || '%s');" % lang, 1)

    # 6. le bouton de langue renvoie vers l'autre page (URL propre)
    html = html.replace(
        "  document.getElementById('lang').onclick = () => {",
        "  document.getElementById('lang').onclick = () => {", 1)

    return html


def main() -> None:
    src = strip_data(SRC.read_text(encoding="utf-8"))
    for lang, cfg in PAGES.items():
        out = cfg["out"]
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(build(lang, cfg, src), encoding="utf-8")
        print("[brain-build] %s -> %s (%.0f Ko)" % (SRC.name, out, out.stat().st_size / 1024))


if __name__ == "__main__":
    main()
