#!/usr/bin/env python3
# Récupère le brouillon d'accueil « orchidée » déjà écrit dans le transcript,
# afin de ne pas le retaper à la main. Le transcript est un .jsonl de Session
# ; on y cherche les blocs d'outil `Write` ciblant `src/app/(app)/page.tsx`,
# on garde le plus long, et on l'écrit tel quel dans tmp-check.
import json
import sys

TRANSCRIPT = sys.argv[1]
CIBLE = "src/app/(app)/page.tsx"

candidates = []
with open(TRANSCRIPT, "r", encoding="utf-8", errors="replace") as handle:
    for line in handle:
        line = line.strip()
        if not line:
            continue
        try:
            msg = json.loads(line)
        except Exception:
            continue
        content = msg.get("message", {}).get("content") if isinstance(msg, dict) else None
        if not isinstance(content, list):
            continue
        for block in content:
            if not isinstance(block, dict):
                continue
            if block.get("type") != "tool_use":
                continue
            tool = block.get("name")
            inp = block.get("input") or {}
            if tool not in ("Write", "write_to_file", "create_file"):
                continue
            path = str(inp.get("file_path") or inp.get("path") or "")
            body = inp.get("content") or inp.get("file_content") or ""
            if path.endswith(CIBLE) and "orchidee" in body:
                candidates.append((len(body), path, body))

if not candidates:
    print("AUCUN BROUILLON TROUVÉ")
    sys.exit(1)

candidates.sort(key=lambda t: t[0])
for taille, path, _ in candidates:
    print(f"brouillon {taille} chars -> {path}")

with open("/home/ares/nubi/tmp-check/page-orchidee-draft.tsx", "w", encoding="utf-8") as out:
    out.write(candidates[-1][2])
print(f"écrit : {candidates[-1][0]} chars (max)")
