# Recherche et propositions préalables — Concours national de l'innovation en cybersécurité

*Document de recherche : ensembles d'idées explorés avant le choix de Fiche-DJ. Il retrace les deux passes de divergence, les preuves locales collectées et les critères de convergence. Spécification retenue : [`docs/ideas/fiche-dj.md`](../ideas/fiche-dj.md).*

## 1. Cadre et contraintes du concours

Source : [Concours national de l'innovation en cybersécurité](https://forum.anc.dj/concours) (ANC / CLE), Forum de Cybersécurité de Djibouti, 10–13 janvier 2027.

- **Éligibilité :** Djiboutiens du pays et de la diaspora, seuls ou en équipe ; étudiants, chercheurs, développeurs, indépendants, startups et entreprises ; plusieurs projets possibles, un dossier par projet, un seul projet finaliste par porteur.
- **Exigence décisive :** *« Votre solution doit fonctionner, au moins en partie. Une idée ou une maquette statique ne suffit pas. »* La démonstration est un choix entre vidéo ≤ 5 min, accès de test ou dépôt de code avec instructions.
- **Dossier :** 1 à 5 documents techniques en PDF (≤ 10 Mo chacun) + formulaire en ligne ; clôture le **31 décembre 2026 à 23 h 59, heure de Djibouti (UTC+3)** ; conserver l'identifiant de l'accusé de réception ; code confidentiel pour le jury.
- **Évaluation :** jury national de cinq membres (cybersécurité, entrepreneuriat, recherche, financement, utilisateurs nationaux) ; quatre niveaux de maturité (prototype, MVP, solution pilote, solution exploitable) avec attentes graduées — un prototype peut l'emporter sur une solution commercialisée ; **5 finalistes**, **3 lauréats**.
- **Après sélection :** notification le 2 janvier 2027, deux séances de préparation à distance, finale le 7 janvier (7 min de présentation + démonstration + questions). Les non-finalistes reçoivent un retour motivé et peuvent figurer au **Catalogue national des projets cyber innovants** avec accompagnement.
- **Hypothèses de l'équipe :** petit effectif (2–3 personnes), ~1 jour de développement, objectif = **dossier solide pour le Catalogue national**, aucune préférence imposée de thématique.

## 2. Passe 1 — Six propositions initiales (idées générales, ancrage léger)

| # | Nom | Utilisateur / risque | Fonction démontrable | Adéquation | Risque principal |
|---|---|---|---|---|---|
| 1 | **DJ-Preuve** | Police judiciaire, parquet, DJ-CERT — preuve numérique altérée ou échange transfrontalier | Empreinte SHA-256 + registre de garde chaîné par hash + fiche vérifiable | Thématique justice (12 janv.) ; démo objectivement vérifiable | Hypothèse d'usage non validée ; trop « générique » sans ancrage procédural |
| 2 | **Poste CERT** | DJ-CERT et CERT sectoriels — coordination durant une panne | Chronologie d'incidents, rôles, escalade, export de fiche de coordination | 11 janv. + exercice national | Risque de paraître « jouet » sans pilote autorisé |
| 3 | **Le Filtre** | Agents d'administrations et PME — phishing SMS/courriel | Moteur heuristique FR/SO/AR + explication + format de signalement + quiz | Fort impact visuel en 7 min ; sensibilisation | Heuristiques ≠ filtre de production ; faux positifs |
| 4 | **Garde-Fou** | Responsable informatique de petite structure — sauvegardes jamais restaurées | Contrôle d'âge/d'intégrité + restauration d'essai réelle + score de préparation | Aligné sur le diagnostic CMM (11 janv.) ; très peu coûteux à bâtir | Périmètre étroit (volontairement) |
| 5 | **Écoute Sûre** | Familles, écoles, adolescents — cyberharcèlement | Formulaire guidé FR/SO → triage d'urgence + fiche d'orientation, zéro PII stockée | 13 janv. ; confidentialité | Ne doit jamais se présenter comme canal officiel ; validation protectorale requise |
| 6 | **Kles** | Petites structures connectées de façon peu fiable — mots de passe partagés | Coffre local chiffré (Argon2 + AES), audit de faiblesses/réutilisation | Souveraineté + hors-ligne | Catégorie saturée ; différenciation fragile |

**Conclusion de la passe 1 :** les idées étaient faisables mais trop détachées des procédures, textes et incidents réellement documentés à Djibouti. Une seconde passe d'ancrage local a été menée.

## 3. Passe 2 — Huit propositions ancrées dans les problèmes locaux

### 3.1 Preuves locales collectées

- **Institution nouvelle :** l'[ANC est créée par la Loi n° 195/AN/25/9ème L](https://www.journalofficiel.dj/texte-juridique/loi-n195-an-25-9eme-l-portant-creation-de-lautorite-nationale-de-cybersecurite/) (adoptée le 12 nov. 2025, promulguée le 14 déc. 2025) avec quatre unités dont **DJ-CERT** ; [Stratégie nationale de cybersécurité 2024–2030](https://www.adi.dj/article/13131) ; score UIT GCI 2024 de 31,47/100. Les procédures se construisent *maintenant* : un prototype qui s'y greffe a une fenêtre d'adoption inhabituelle.
- **Droit applicable :** [Code numérique, Loi n° 019/AN/23/9ème L](https://www.journalofficiel.dj/texte-juridique/loi-n019-an-23-9eme-l-portant-code-numerique/) — art. 169 (notification des atteintes significatives par **courrier recommandé avec accusé de réception** à l'ANC et au régulateur), art. 676 (compétence des juridictions djiboutiennes lorsque le contenu est accessible depuis Djibouti ou que la victime est djiboutienne). Loi 195 — art. 3 (*« incident de sécurité significatif »* : > 4 h consécutives de continuité d'une infrastructure vitale **ou** atteinte à l'intégrité de données sensibles), art. 4(12)–(17), art. 9 (certification réservée à l'ANC), art. 13 (OIV : notifier « sans délai »).
- **Risques documentés :** campagne de phishing usurpant « fausses promotions Internet Djibouti Télécom » (signalée sept. 2025) ; faux sites bancaires, logiciels piratés, mots de passe/accès faibles, sauvegardes hors ligne et surveillance des noms de domaine ([atelier ANC/Banque centrale, oct. 2026](https://rtd.dj/une-equipe-specialisee-en-cybersecurite-anime-un-atelier-de-sensibilisation-destine-aux-acteurs-economiques/)) ; escroqueries crypto/investissement en hausse ([OCIndex 2025](https://ocindex.net/assets/downloads/2025/english/ocindex_profile_djibouti_2025.pdf)) ; [compromission probable d'un réseau gouvernemental par Unit 42 en 2025](https://www.16sectors.org/country/dj) (partiellement vérifié) ; coupures de câbles sous-marins (AAE-1, PEACE, EASSy, SEACOM/EIG, 2024–2025) avec ~48 h de réacheminement ([Djibouti Telecom](https://international.djiboutitelecom.dj/djibouti-telecom-ensures-network-resilience/)).
- **Canaux existants et frictions :** [DJ-CERT « Déclaration d'incidents »](https://cert.gouv.dj/Declaration/) impose une **fiche .docx** téléchargée puis envoyée à `signalement@cert.gouv.dj` (clé PGP disponible, +253 21 44 44 00) ; [CyberSafe](https://internet-signalement.gouv.dj/escroquerie-en-ligne/) couvre quatre catégories (escroquerie en ligne, exploitation sexuelle des enfants, incitation à la haine, menaces/extorsion) avec 116 / 999 en urgence. Dans [l'entretien d'octobre 2026 de l'ANC](https://www.lanation.dj/entretien-cyber-securite-nous-nattendons-pas-des-citoyens-soient-des-experts-mais-quils-parlent-ilyane-abdoulfatah-moussa-responsable/), l'ANC annonce une future plateforme de signalement, conseille *« ne pas effacer les messages, faire des captures d'écran et noter le nom du compte concerné »*, et souligne la honte des victimes ainsi que le fait que *« beaucoup de familles ne suivent pas nos publications numériques »*.
- **Contraintes de conception locales :** français, somali, afar, arabe ; faible bande passante et coupures ; téléphones partagés ; confiance par relais communautaires ; langues et accessibilité pour les personnes handicapées (art. 4(13)) ; secteurs OIV (port/APZFD, télécoms, banque/paiement mobile, énergie, santé). Partenaires du Forum : APZFD, MDENI, CLE, Université de Djibouti, UE, Hedal Consulting.

### 3.2 Huit directions locales

| # | Nom | Problème local concret | Fonction principale (démo ≤ 1 jour) | Pilote institutionnel |
|---|---|---|---|---|
| 1 | **Fiche-DJ** | Déclaration OIV « sans délai » via un .docx envoyé par courriel, sans contrôle du seuil légal de 4 h (Art. 3) | Formulaire guidé FR/SO sur les 7 catégories DJ-CERT, classification déterministe Art. 3, fiche pré-remplie + liste de preuves + brouillon PGP | DJ-CERT, OIV (APZFD, banques, Djibouti Télécom), ANC GRR |
| 2 | **Preuve-SMS** | Victime d'arnaque sommée de « conserver les preuves » sans savoir comment les conditionner ni vers qui se tourner | Assistant mobile hors-ligne FR/SO/AR : captures horodatées, hash, dossier de signalement scellé routé vers CyberSafe / 116 / 999 / DJ-CERT | ANC CultureCyber, Police/Gendarmerie, CyberSafe |
| 3 | **Vrai ou Faux** | Leurres locaux (fausse promo Djibouti Télécom, faux site bancaire, demande de code SMS) | Moteur de règles FR/SO/AR + liste blanche d'institutions locales + verdict expliqué + quiz de 3 leurres | Campagne ANC, banques / paiement mobile, écoles |
| 4 | **Chaîne de garde** | Preuve transfrontalière dont la manipulation n'est pas documentée (thématique 12 janv.) | Registre de garde chaîné par hash + reçu d'intégrité QR + vérificateur | Magistrats, police judiciaire, DJ-CERT (Art. 4(17)) |
| 5 | **Registre OIV** | ANC doit proposer la liste initiale des OIV et conduit le diagnostic CMM ; dépendances en cascade (câble → opérateur → banque/port) | Auto-évaluation OIV : services critiques + dépendances + contrôles Art. 13 → fiche OIV et graphe (données synthétiques) | ANC GRR, MDENI, APZFD |
| 6 | **Hors-ligne CERT** | Coordination impossible précisément quand une coupure de câble ou d'opérateur coupe la connectivité | Tableau d'incidents en réseau local avec fiche de coordination imprimable / SMS ; démo Wi-Fi coupé en direct | DJ-CERT + opérateurs (exercice national) |
| 7 | **Compétences Cyber DJ** | Employeurs incapables de décrire les tâches d'un débutant ; étudiants sans visibilité (feuille de route 12 janv.) | Auto-évaluation par rôle (agent SOC, admin sécurisé, sensibilisateur, dev sécurisé) → écart + parcours + fiche de compétences | Université de Djibouti, CLE, employeurs |
| 8 | **Garde-Fou (localisé)** | Atelier bancaire ANC : « sauvegardes régulières, copies hors ligne, inventaire » jamais testés | CLI : âge/hash des sauvegardes + **restauration réelle** en bac à sable + score de préparation | Petites administrations, PME, banques |

**Liens avec la passe 1 :** DJ-Preuve se scinde en **Fiche-DJ** (accueil institutionnel, ancrage légal fort) et **Chaîne de garde** (garde judiciaire) ; **Preuve-SMS** remplace le pitch générique de sensibilisation par le comportement exact demandé par l'ANC ; **Hors-ligne CERT** transforme la contrainte réelle des coupures de câbles en moment de démonstration.

## 4. Convergence et sélection

Critères pondérés par l'objectif déclaré (dossier solide pour le Catalogue) et la contrainte (2–3 personnes, ~1 jour) :

1. **Ancrage dans un texte ou une procédure existante** (jury national, crédibilité immédiate).
2. **Démo objectivement vérifiable** en ≤ 5 min (pas de « confiance aveugle »).
3. **Pilote institutionnel nommable** avec un chemin de contact court (deux testeurs = niveau MVP).
4. **Zéro donnée réelle / zéro infrastructure critique** dans la démonstration.
5. **Faisabilité en un jour** sans dépendance lourde.

| Direction | Ancrage légal/procédural | Démo vérifiable | Pilote accessible | Charge 1 jour |
|---|---|---|---|---|
| **Fiche-DJ** | ★★★ (Art. 3 Loi 195 + fiche DJ-CERT + Art. 169) | ★★★ (3 h → 5 h bascule la qualification) | ★★★ | Faible |
| Preuve-SMS | ★★ (conseils ANC + CyberSafe + Art. 676) | ★★ | ★★ | Moyenne |
| Hors-ligne CERT | ★★★ (11 janv. + exercice) | ★★★ (Wi-Fi coupé) | ★★★ | Moyenne |
| Vrai ou Faux | ★★ (phishing Djibouti Télécom) | ★★★ | ★★ | Faible |
| Garde-Fou | ★★ (atelier bancaire + CMM) | ★★ | ★★ | Faible |
| Chaîne de garde | ★★★ (12 janv.) | ★★★ | ★★ | Moyenne |
| Registre OIV | ★★★ (Art. 9/13) | ★★ | ★★ | Moyenne |
| Compétences Cyber DJ | ★★ (12 janv.) | ★★ | ★★ | Moyenne |

**Retenu : Fiche-DJ.** Il réutilise un formulaire national existant, une définition légale chiffrée (4 heures) et un destinataire nommé ; sa démonstration est falsifiable en direct ; aucun jeu de données sensible n'est requis ; et la voie vers un pilote DJ-CERT/OIV est la plus courte. **Dauphins :** Preuve-SMS (meilleur volet citoyen, en phase avec la campagne CultureCyber d'octobre 2026) et Hors-ligne CERT (meilleur effet scénique lié à la fragilité des câbles).

## 5. Frontières de concours retenues

- Aucune soumission « idée seule » ni maquette statique ; démonstration fonctionnelle obligatoire.
- Ne jamais se présenter comme canal officiel ANC/DJ-CERT/CyberSafe, ni revendiquer la recevabilité juridique d'une preuve ou une certification ANC (Art. 9), ni réaliser d'attribution (Art. 3).
- Données synthétiques uniquement dans la démonstration ; aucun PII, identifiant, SMS réel ou inventaire OIV réel.
- 100 % côté client, zéro rétention ; accessibilité (art. 4(13)) et libellés locaux comme atouts pour le jury.
- Maturité annoncée avec honnêteté (niveau 1 → MVP niveau 2 avec deux retours de testeurs) et feuille de route de 6 mois vers un pilote et le Catalogue national.

## 6. Sources

- Concours et programme : https://forum.anc.dj/concours · https://forum.anc.dj/programme · https://forum.anc.dj/thematiques
- Textes : Loi n° 195/AN/25/9ème L (ANC) · Loi n° 019/AN/23/9ème L (Code numérique) · Stratégie nationale 2024–2030
- Canaux : https://cert.gouv.dj/Declaration/ · https://internet-signalement.gouv.dj/escroquerie-en-ligne/
- Contexte et incidents : ANC / La Nation (oct. 2026) · RTD (oct. 2026) · Djibouti Telecom (2024–2025) · OCIndex Djibouti 2025 · The Observatory (16sectors.org)
