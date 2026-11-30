"""Check that an edited blog article kept everything SEO depends on, compared with a git revision.

Usage: python3 tools/seo/compare_article_seo.py [--rev main] <slug> [<slug> ...]   (from the repository root)

Made for tightening articles (2026-12-01): prose may get shorter, but these must not change:
- the frontmatter (title, seoTitle, description, targetKeyword, answer, faq, gameCard...), except gameCardAfter;
- every H2 and H3, in order, and the 2-sentence capsule right under each H2 (word for word);
- the table (word for word), the "Example scenario" quote block, every internal and external link (same targets);
- every bold item label (game names like "**Campus trivia.**") and the number of list items in each section;
- the target keyword: it may not appear fewer times than before.
It also prints the word count before and after. Exit code 1 on any problem.
"""
import re, subprocess, sys

args = sys.argv[1:]
rev = "HEAD"
if args[:1] == ["--rev"]:
    rev, args = args[1], args[2:]


def parse(text):
    _, fm, body = text.split("---", 2)
    fm_lines = [l for l in fm.strip().splitlines() if not l.startswith("gameCardAfter:")]
    parts = re.split(r"^## (.*)$", body, flags=re.M)
    sections = []
    for i in range(1, len(parts), 2):
        sec = parts[i + 1].strip()
        items = len(re.findall(r"^\s*(?:\d+\.|[-*]) ", sec, re.M))
        sections.append((parts[i], sec.split("\n\n")[0].strip(), items))
    kw = re.search(r'targetKeyword: "(.*)"', fm)
    return {
        "fm": fm_lines,
        "h2": [s[0] for s in sections],
        "capsules": [s[1] for s in sections],
        "items": [s[2] for s in sections],
        "h3": re.findall(r"^### (.*)$", body, re.M),
        "table": re.findall(r"^\|.*\|\s*$", body, re.M),
        "scenario": re.findall(r"^>.*$", body, re.M),
        "links": sorted(re.findall(r"\]\(([^)]+)\)", body)),
        "bold": re.findall(r"\*\*([^*]+)\*\*", body),
        "kw": len(re.findall(re.escape(kw.group(1)), body, re.I)) if kw else 0,
        "words": len(body.split()),
    }


ok = True
for slug in args:
    path = f"src/content/blog/{slug}.md"
    before = parse(subprocess.run(["git", "show", f"{rev}:{path}"], capture_output=True, text=True, check=True).stdout)
    after = parse(open(path).read())
    errs = []
    for key in ("fm", "h2", "h3", "capsules", "items", "table", "scenario", "links"):
        if before[key] != after[key]:
            errs.append(key)
    missing = [b for b in before["bold"] if b not in after["bold"]]
    if missing:
        errs.append(f"bold labels missing: {missing[:5]}")
    if after["kw"] < before["kw"]:
        errs.append(f"keyword count {before['kw']} -> {after['kw']}")
    cut = 100 * (before["words"] - after["words"]) // max(before["words"], 1)
    print(f"{slug}: words {before['words']} -> {after['words']} (-{cut}%)", "OK" if not errs else f"PROBLEMS: {errs}")
    ok &= not errs
sys.exit(0 if ok else 1)
