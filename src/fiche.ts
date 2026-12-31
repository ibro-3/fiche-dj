import type { Classification } from './classifier';
import { buildEvidenceChecklist } from './evidence';
import { dureeValide, formaterHeures } from './duree';
import {
  DJ_CERT_CHANNEL,
  INCIDENT_CATEGORIES,
  RAPPEL_ART_169,
  UI_LABELS,
  type DeclarationInput,
} from './model';

export interface FicheExport {
  champs: Record<string, string>;
  elementsDePreuve: string[];
  regles: string[];
}

/** Rubriques de la fiche Word officielle de DJ-CERT, dans l'ordre, puis le complément propre à Fiche-DJ. */
export const RUBRIQUES: readonly { titre: string; champs: readonly string[] }[] = [
  {
    titre: '1. Contact',
    champs: ['Organisme', 'Nom et prénom du responsable', 'Fonction', 'Email', 'Téléphone'],
  },
  {
    titre: '2. Détails sur l’incident',
    champs: [
      'Date de détection (UTC+3)',
      'Type d’incident',
      'État de l’incident',
      'Actif concerné',
      'Description de l’évènement de sécurité',
    ],
  },
  {
    titre: 'Impact de l’attaque',
    champs: [
      'Perte de données',
      'Arrêt d’activité',
      'Endommagement de système',
      'Estimation de la perte financière',
      'Atteinte à l’intégrité aux systèmes ou données',
      'Atteinte à des personnes',
    ],
  },
  {
    titre: 'Preuve et actions',
    champs: ['Type de preuves', 'Actions prises par l’équipe IT ou sécurité'],
  },
  {
    titre: 'Complément Fiche-DJ (hors fiche officielle)',
    champs: [
      'Opérateur d’importance vitale (OIV)',
      'Incident de sécurité significatif (Art. 3, Loi 195)',
      'Règles appliquées',
      'Éléments de preuve à conserver',
    ],
  },
];

function ouNonRenseigne(valeur: string): string {
  return valeur.trim() || 'Non renseigné';
}

function dateLisible(valeur: string): string {
  const [, a, m, j, h] = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/.exec(valeur) ?? [];
  return a ? `${j}/${m}/${a} ${h}` : ouNonRenseigne(valeur);
}

function arretActivite(input: DeclarationInput): string {
  const duree = input.dureeInterruptionHeures;
  const lignes = [
    !dureeValide(duree)
      ? 'À vérifier (durée invalide)'
      : duree === 0
        ? 'Aucune interruption constatée'
        : `${formaterHeures(duree)} (début : ${dateLisible(input.dateHeureUtc3)} UTC+3)`,
  ];
  if (input.etatIncident === 'en_cours') {
    lignes.push(
      `Durée totale estimée : ${dureeValide(input.dureeEstimeeHeures) ? formaterHeures(input.dureeEstimeeHeures) : 'inconnue'}`,
    );
  }
  return lignes.join('\n');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function qualification(classification: Classification): string {
  if (classification.significant) return 'OUI';
  return classification.aVerifier ? 'À VÉRIFIER' : 'NON';
}

export function buildFiche(
  input: DeclarationInput,
  classification: Classification,
): FicheExport {
  const categorie = INCIDENT_CATEGORIES.find((c) => c.id === input.categorie);
  const elementsDePreuve = buildEvidenceChecklist(input);
  const regles = classification.regles;
  const libelles = UI_LABELS.fr;

  return {
    champs: {
      Organisme: ouNonRenseigne(input.organisation),
      'Nom et prénom du responsable': ouNonRenseigne(input.responsable),
      Fonction: ouNonRenseigne(input.fonction),
      Email: ouNonRenseigne(input.email),
      Téléphone: ouNonRenseigne(input.telephone),
      'Date de détection (UTC+3)': dateLisible(input.dateDetectionUtc3),
      'Type d’incident': categorie?.caseOfficielle ?? `Autre : ${categorie?.fr ?? input.categorie}`,
      'État de l’incident': libelles[input.etatIncident],
      'Actif concerné': ouNonRenseigne(
        [input.serviceImpacte, input.perimetre].filter((v) => v.trim()).join(' — '),
      ),
      'Description de l’évènement de sécurité': ouNonRenseigne(input.description),
      'Perte de données': `Données sensibles divulguées ou volées : ${libelles[input.donneesDivulguees]}`,
      'Arrêt d’activité': arretActivite(input),
      'Endommagement de système': ouNonRenseigne(input.endommagement),
      'Estimation de la perte financière': ouNonRenseigne(input.perteFinanciere),
      'Atteinte à l’intégrité aux systèmes ou données': `Données sensibles modifiées, altérées ou détruites : ${libelles[input.donneesSensibles]}`,
      'Atteinte à des personnes': ouNonRenseigne(input.atteintePersonnes),
      'Type de preuves': ouNonRenseigne(input.typesPreuves),
      'Actions prises par l’équipe IT ou sécurité': ouNonRenseigne(input.actionsImmediatees),
      'Opérateur d’importance vitale (OIV)': input.isOiv ? 'Oui' : 'Non',
      'Incident de sécurité significatif (Art. 3, Loi 195)': qualification(classification),
      'Règles appliquées': regles.join('\n'),
      'Éléments de preuve à conserver': elementsDePreuve.join('\n'),
    },
    elementsDePreuve,
    regles,
  };
}

export function renderPrintableBody(fiche: FicheExport): string {
  const lignes = RUBRIQUES.map(
    ({ titre, champs }) =>
      `<tr><th class="rubrique" scope="rowgroup" colspan="2">${escapeHtml(titre)}</th></tr>\n${champs
        .map(
          (cle) =>
            `<tr><th scope="row">${escapeHtml(cle)}</th><td>${escapeHtml(fiche.champs[cle]).replace(/\n/g, '<br />')}</td></tr>`,
        )
        .join('\n')}`,
  ).join('\n');

  return `<h1>${escapeHtml(DJ_CERT_CHANNEL.formName)} — préparation assistée (Fiche-DJ)</h1>
  <table>
    ${lignes}
  </table>
  <p class="notice">Outil d’aide indépendant, non officiel. Vérifier chaque champ avant transmission à ${escapeHtml(DJ_CERT_CHANNEL.email)} (${escapeHtml(DJ_CERT_CHANNEL.phone)}). Chiffrement PGP recommandé. Aucune donnée n’a été envoyée ni conservée par cet outil.</p>
  <p class="notice">${escapeHtml(RAPPEL_ART_169)}</p>`;
}

export function renderPrintableFiche(fiche: FicheExport): string {
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(DJ_CERT_CHANNEL.formName)} — Fiche-DJ</title>
  <style>
    body { font-family: sans-serif; font-size: 16px; color: #0b1f3a; margin: 2rem; }
    h1 { font-size: 1.4rem; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #9db1c9; padding: .55rem; text-align: left; vertical-align: top; }
    th { width: 35%; background: #eef3f9; }
    th.rubrique { width: auto; background: #123f75; color: #fff; }
    .notice { margin-top: 1.2rem; font-size: .9rem; }
    @media print { .notice { page-break-inside: avoid; } }
  </style>
</head>
<body>
  ${renderPrintableBody(fiche)}
</body>
</html>`;
}

export function buildJsonExport(fiche: FicheExport): string {
  return JSON.stringify(fiche, null, 2);
}

export function buildMailDraft(fiche: FicheExport): {
  to: string;
  subject: string;
  body: string;
} {
  const lignes = RUBRIQUES.map(({ titre, champs }) =>
    [titre.toUpperCase(), ...champs.map((cle) => `${cle} : ${fiche.champs[cle]}`)].join('\n'),
  ).join('\n\n');

  return {
    to: DJ_CERT_CHANNEL.email,
    subject: `Déclaration d’incident — ${fiche.champs['Organisme']} — ${fiche.champs['Date de détection (UTC+3)']}`,
    body: [
      'Bonjour,',
      '',
      'Veuillez trouver ci-dessous les éléments préparés pour une déclaration d’incident.',
      '',
      lignes,
      '',
      '—',
      `Destinataire : ${DJ_CERT_CHANNEL.email} — ${DJ_CERT_CHANNEL.phone}`,
      'Outil d’aide indépendant, non officiel : vérifier les champs avant envoi ; utiliser la clé publique PGP de DJ-CERT et joindre la fiche signée selon la procédure en vigueur.',
      RAPPEL_ART_169,
      'Aucun envoi automatique n’a été effectué par Fiche-DJ.',
    ].join('\n'),
  };
}
