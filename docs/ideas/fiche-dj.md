# Fiche-DJ — assistant de déclaration d'incident conforme au cadre djiboutien

*Direction retenue : idée n°1. Dossier visé : Concours national de l'innovation en cybersécurité (ANC/CLE), dépôt avant le 31 décembre 2026 à 23 h 59 UTC+3, parcours Catalogue national.*

## Problem Statement

**How might we** help a Djiboutian OIV or public-sector IT team notify DJ-CERT and the ANC *« sans délai »* of a security incident with complete, structured information, when the intake is still a downloaded Word form emailed in and the statutory 4-hour threshold for a *significant incident* is never checked?

## Recommended Direction

A lightweight, offline-capable web assistant (French, Somali labels) that turns an admin's messy incident description into the structured fields of [DJ-CERT's existing *Fiche de déclaration d'incident*](https://cert.gouv.dj/Declaration/), automatically evaluates the **« incident de sécurité significatif »** definition in [Loi n° 195/AN/25/9ème L, Art. 3](https://www.journalofficiel.dj/texte-juridique/loi-n195-an-25-9eme-l-portant-creation-de-lautorite-nationale-de-cybersecurite/) (>4 consecutive hours of OIV service continuity impact **or** compromised sensitive-data integrity), attaches an evidence checklist, and exports a filled declaration (PDF/JSON) plus a PGP-ready mail draft for `signalement@cert.gouv.dj`. It sits **beside** DJ-CERT, never in place of it, and reminds the operator of the [Code numérique Art. 169](https://www.journalofficiel.dj/texte-juridique/loi-n019-an-23-9eme-l-portant-code-numerique/) notification obligation.

**Why this direction:** it reuses an existing national form, a statutory threshold and a named channel — no invented institution, no speculative threat model. The demo is objectively verifiable (switch duration from 3 h to 5 h and the legal classification flips), it needs no real incident data, a 2–3 person team can ship it in ~1 day, and the institutional pilot path (DJ-CERT, OIV such as APZFD/banks/Djibouti Télécom, ANC *Gouvernance, Risques et Résilience*) is concrete.

**Single-screen flow:**

```
1. Type d'incident (7 catégories DJ-CERT)
2. Service / OIV concerné, date-heure UTC+3, durée d'interruption
3. Intégrité de données sensibles : oui / non / inconnu
        ↓
   [Résultat déterministe : INCIDENT DE SÉCURITÉ SIGNIFICATIF — Art. 3, Loi 195]
        ↓
   [Fiche pré-remplie] + [Liste de preuves à conserver]
        ↓
   [Exporter PDF / JSON]  +  [Préparer courriel PGP → signalement@cert.gouv.dj]
```

*Accroche FR proposée pour le dossier : « Déclarer un incident en moins de cinq minutes, sans rien oublier ni attendre la fin de la panne. »*

## Goals, non-goals, anti-goals

- **Goals:** working core in ~1 day; FR UI with SO labels; Art. 3 classification; filled fiche + evidence checklist export; two tester quotes (MVP level 2); 3 technical PDFs + ≤5 min demo video; explicit Catalogue pilot roadmap.
- **Non-goals:** multi-tenant SaaS, case management, automated submission, threat attribution, continuous monitoring/agent.
- **Anti-goals:** impersonating DJ-CERT or the ANC, claiming legal admissibility of exported files or ANC certification, collecting real incident data or personal data.

## Constraints

- **Contest:** Djiboutian applicant (pays or diaspora); working prototype mandatory (no idea or static mockup); 1–5 PDFs ≤10 MB each; demo = ≤5 min video, test access or code repo with instructions; deadline 31 Dec 2026 23:59 UTC+3; receipt ID to keep; 5 finalists notified 2 Jan, two remote prep sessions, 7-min pitch + demo + jury Q&A on 7 Jan; code remains confidential to the jury; non-finalists can still enter the Catalogue national.
- **Legal / local:** Loi 195 Art. 3, 4(13) accessibility, 4(16) judicial cooperation, 9 (ANC certification prerogative), 13 (OIV "sans délai"); Code numérique Art. 169 (registered letter with acknowledgement) and Art. 676 (jurisdiction); DJ-CERT categories (malware, phishing/hameçonnage, DoS/DDoS, accès non autorisé, perte de service, divulgation d'information, ransomware), `signalement@cert.gouv.dj`, +253 21 44 44 00, PGP key; low bandwidth, shared devices, FR/SO/AR context, privacy-by-design.
- **Team:** 2–3 people, ~1 day, synthetic data only.

## Key Assumptions to Validate

- [ ] **A1 — Workflow fit:** an OIV/DJ-CERT staff member will use a pre-filled fiche instead of the .docx. *Test:* walk one synthetic outage scenario past 2 people and capture quotes.
- [ ] **A2 — Threshold mapping:** the statutory >4 h / sensitive-data criterion matches how they actually triage urgency. *Test:* present the 3 h vs. 5 h toggle live and ask whether the classification matches their judgment.
- [ ] **A3 — Export usefulness:** PDF/JSON + PGP-ready mail draft is practical for them. *Test:* confirm with a DJ-CERT or OIV contact; if unreachable in 24 h, note explicitly as an unvalidated assumption in PDF 03.

## MVP Scope (1 day, 3 people)

**In:**
- The 7 DJ-CERT incident categories and the core fields (organisation, service impacté, date/heure UTC+3, durée, données sensibles, périmètre, contact, actions immédiates).
- Deterministic Art. 3 classifier with an explicit, auditable rule display (no black box).
- Evidence checklist derived from ANC's citizen/institutional guidance (ne pas effacer les messages, captures d'écran, horodatage, noms de comptes, inventories, sauvegardes).
- Client-side export: filled fiche PDF + JSON + mailto/PGP-ready text. No server, no account, zero data retention.
- 3 synthetic demonstration scenarios (e.g. perte de service opérateur 5 h, tentative de phishing 20 min, divulgation de données sensibles sans interruption).

**If time allows:** Somali labels, PWA/offline local HTML, accessibility pass (contrast, keyboard navigation, ≥16 px text).

**Team split:** Dev A — data model, classifier rules, scenario tests. Dev B — UI, PDF/JSON export, accessibility. Lead — 3 PDFs, demo script, recruit 2 testers, record the ≤5 min video.

**Definition of done:** 3 scenarios pass, 2 tester quotes documented, 5-minute video recorded, dossier uploaded with receipt ID saved.

## Not Doing (and why)

- **Hash-chain custody / blockchain** — that's a separate problem and user (judicial chain of custody, idea n°4); intake does not need immutability machinery.
- **Automatic sending to `signalement@cert.gouv.dj`** — no authorisation, and an unsafe failure mode if a draft goes out incomplete.
- **Official ANC/DJ-CERT branding or logo** — avoids any appearance of impersonation without written permission.
- **Real incident data, real SMS, real credentials or real OIV inventories** — privacy/legal risk; synthetic scenarios only.
- **Full AR/AF translation** — scope creep for day one; FR + SO labels, AR/AF on the roadmap.
- **Cloud backend or accounts** — sovereignty, offline resilience and zero retention are stronger selling points.

## Dossier plan (≤5 PDFs, ≤10 MB each + ≤5 min demo)

1. `01-note-technique.pdf` (3–4 p) — problem, architecture diagram, classifier rules, 100% client-side data flow, limits and security properties.
2. `02-cadre-juridique-et-usage.pdf` (2–3 p) — mapping to Loi 195 Art. 3/13, Code numérique Art. 169/676, DJ-CERT's existing fiche and channel, SNC 2024–2030; explicit *« outil d'aide indépendant, non officiel »*.
3. `03-essais-et-feuille-de-route.pdf` (2 p) — 3 synthetic scenarios with expected vs. observed classification, 2 tester quotes, 6-month roadmap toward an ANC/OIV pilot and Catalogue entry.
- **Démo:** ≤5 min screencast + public code repo with README and synthetic fixtures (or hosted static build).
- **Pitch 7 min:** 30 s contexte local · 90 s problème & cadre légal · 2 min démo (basculer 3 h → 5 h) · 90 s résultats & retours testeurs · 90 s feuille de route & pilote.

## Open Questions

- Can you reach **two testers** today (DJ-CERT, an OIV IT lead, or an ANC contact)? Their quotes are what make the dossier credible.
- **FR only**, or **FR + Somali labels** for the day-one build?
- Static **offline-capable web app** acceptable, or do you specifically want a CLI?
- Should the export reproduce DJ-CERT's exact `.docx` fiche field names, or use a neutral structured PDF/JSON with a mapping table?

*Approval of this one-pager covers the direction and design; the implementation plan comes next.*
