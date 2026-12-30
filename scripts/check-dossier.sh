#!/usr/bin/env bash
set -euo pipefail

dossier="docs/dossier"
limit=$((10 * 1024 * 1024))
pdfs=()

for f in "$dossier"/*.pdf; do
  [ -f "$f" ] || continue
  pdfs+=("$f")
done

if [ "${#pdfs[@]}" -lt 1 ] || [ "${#pdfs[@]}" -gt 5 ]; then
  echo "ÉCHEC : attendu 1 à 5 PDF dans $dossier, trouvé ${#pdfs[@]}" >&2
  exit 1
fi

for f in "${pdfs[@]}"; do
  taille=$(stat -c%s "$f")
  if [ "$taille" -gt "$limit" ]; then
    echo "ÉCHEC : $f dépasse 10 Mo ($taille octets)" >&2
    exit 1
  fi
  printf 'OK  %-60s %8d octets\n' "$f" "$taille"
done

if ! grep -q 'npm install' README.md || ! grep -q 'npm test' README.md; then
  echo "ÉCHEC : README.md ne contient pas les instructions d'installation et de test" >&2
  exit 1
fi

if [ ! -s "$dossier/demo-script.md" ]; then
  echo "ÉCHEC : $dossier/demo-script.md absent ou vide" >&2
  exit 1
fi

echo "Contrôle du dossier : OK (${#pdfs[@]} PDF, démonstration et instructions présentes)"
