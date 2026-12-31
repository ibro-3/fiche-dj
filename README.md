# Fiche-DJ

**Assistant indépendant de préparation de déclaration d'incident conforme au cadre djiboutien.**

Fiche-DJ aide un responsable informatique d'administration, d'entreprise ou d'opérateur d'importance vitale (OIV) à préparer la [*Fiche de déclaration d'incident* de DJ-CERT](https://cert.gouv.dj/Declaration/) et à vérifier si l'incident répond à la définition légale de l'« incident de sécurité significatif » de l'[article 3 de la Loi n° 195/AN/25/9ème L](https://www.journalofficiel.dj/texte-juridique/loi-n195-an-25-9eme-l-portant-creation-de-lautorite-nationale-de-cybersecurite/).

> **Outil d'aide indépendant, non officiel.** Il ne remplace ni DJ-CERT ni l'ANC, n'envoie aucun message et ne confère aucune valeur juridique à la fiche produite. Vérifiez chaque champ avant transmission à `signalement@cert.gouv.dj` et utilisez la clé publique PGP publiée par DJ-CERT.

## Lancer le prototype

```bash
npm install
npm run dev
```

Tests et compilation statique :

```bash
npm test
npm run build
```

Le dossier `dist/` est une application statique autonome : elle fonctionne hors connexion après chargement, sans serveur, sans compte et sans base de données. **Aucune donnée saisie n'est envoyée ni conservée.** La démonstration utilise exclusivement cinq scénarios synthétiques (`Organisme fictif A`, `Organisme fictif B`).

## Fonctionnement

1. Saisir l'incident selon les rubriques de la fiche Word officielle de DJ-CERT.
2. Lire la qualification et les règles affichées (Art. 3, Loi n° 195/AN/25) : significatif, non significatif ou à vérifier. Pour un incident en cours, la durée totale **estimée** compte, car la loi vise l'incident « susceptible » de dépasser 4 h.
3. Si le service est interrompu, suivre le **compte à rebours des 4 heures**.
4. Consulter la liste de preuves à conserver, puis enregistrer la fiche en PDF (impression du navigateur), exporter en JSON ou préparer un brouillon de courriel à chiffrer avec PGP.

Une divulgation de données (confidentialité) est signalée « à vérifier » : l'article 3 ne vise expressément que l'intégrité.

## Langues et accessibilité

Interface en français avec libellés en somali, texte ≥ 16 px, contraste AA, navigation au clavier et annonce de la qualification via `aria-live="polite"`.

## Dossier du concours

- `docs/ideas/fiche-dj.md` — spécification et périmètre.
- `docs/research/propositions.md` — recherche préalable et propositions écartées.
- `docs/dossier/01-note-technique.pdf` — architecture et règles.
- `docs/dossier/02-cadre-juridique-et-usage.pdf` — correspondance juridique et limites.
- `docs/dossier/03-essais-et-feuille-de-route.pdf` — scénarios, état des essais et feuille de route.
- `docs/dossier/demo-script.md` — storyboard de la vidéo ≤ 5 min et script de pitch 7 min.

**Dépôt de code :** https://github.com/ibro-3/fiche-dj (public).

**Lien à renseigner avant le dépôt :** vidéo de démonstration (≤ 5 min), si vous choisissez la vidéo plutôt que le dépôt de code comme démonstration.

Concours national de l'innovation en cybersécurité — candidatures jusqu'au 31 décembre 2026 à 23 h 59, heure de Djibouti : https://forum.anc.dj/concours/candidature
