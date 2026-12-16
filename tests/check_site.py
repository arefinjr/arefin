#!/usr/bin/env python3
"""Validate the static site's links, accessible names, image metadata, and redirects.

Uses Python's standard library; no packages required.
"""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]

class Document(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.tags = []
        self.feed(path.read_text(encoding="utf-8"))
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

def local_target(path, url):
    parts = urlsplit(url)
    if parts.scheme or parts.netloc:
        return None, None
    dest = (path.parent / unquote(parts.path)).resolve() if parts.path else path
    if ROOT not in (dest, *dest.parents):
        raise AssertionError(f"Link escapes website: {path}: {url}")
    return dest, unquote(parts.fragment)

def check():
    docs = {p.resolve(): Document(p) for p in ROOT.rglob("*.html")}
    errors = []
    references = pictures = 0
    for path, doc in docs.items():
        tags = doc.tags
        ids = Counter(attrs["id"] for tag, attrs in tags if "id" in attrs)
        for id_, n in ids.items():
            if n != 1: errors.append(f"{path.name}: duplicate id {id_}")
        if sum(tag == "h1" for tag, _ in tags) != 1:
            errors.append(f"{path.name}: expected one h1")
        if not any(tag == "html" and attrs.get("lang") for tag, attrs in tags):
            errors.append(f"{path.name}: missing language")
        for tag, attrs in tags:
            if tag == "img":
                pictures += 1
                if "alt" not in attrs:
                    errors.append(f"{path.name}: image missing alt attribute: {attrs}")
                if any(not attrs.get(k, "").isdigit() or int(attrs[k]) <= 0 for k in ("width","height")):
                    errors.append(f"{path.name}: invalid image dimensions: {attrs}")
            for k in ("aria-labelledby", "aria-describedby", "aria-controls"):
                if k in attrs and any(i not in ids for i in attrs[k].split()):
                    errors.append(f"{path.name}: invalid {k}: {attrs[k]}")
            for k in ("src","href"):
                if k not in attrs: continue
                dest, fragment = local_target(path, attrs[k])
                if dest is None: continue
                references += 1
                if not dest.is_file():
                    errors.append(f"{path.name}: missing file {attrs[k]}")
                elif fragment and dest in docs and not any(a.get("id") == fragment for _,a in docs[dest].tags):
                    errors.append(f"{path.name}: missing fragment {attrs[k]}")
        for tag, attrs in tags:
            if tag == "meta" and attrs.get("http-equiv","").lower()=="refresh":
                _, url = attrs["content"].split("url=", 1)
                dest, fragment = local_target(path, url)
                if dest not in docs or not any(a.get("id") == fragment for _,a in docs[dest].tags):
                    errors.append(f"{path.name}: incorrect legacy redirect")
    project_pages = list((ROOT/"projects").glob("*.html"))
    if len(project_pages) != 5: errors.append("Expected five case studies")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"PASS: {len(docs)} HTML files, {references} local links/assets, {pictures} image references, valid IDs, redirects and accessibility attributes.")

if __name__ == "__main__":
    check()
