import type { Classification } from './classifier';
import { buildEvidenceChecklist } from './evidence';
import {
  DJ_CERT_CHANNEL,
  INCIDENT_CATEGORIES,
  type DeclarationInput,
} from './model';

export interface FicheExport {
  champs: Record<string, string>;
  elementsDePreuve: string[];
  regles: string[];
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
  if (classification.aVerifier) return 'À VÉRIFIER';
  return classification.significant ? 'OUI' : 'NON';
}

export function buildFiche(
  input: DeclarationInput,
  classification: Classification,
): FicheExport {
  const categorie = INCIDENT_CATEGORIES.find((c) => c.id === input.categorie);
  const elementsDePreuve = buildEvidenceChecklist(input);
  const regles = classification.regles;
  const duree = input.dureeInterruptionHeures;
  const dureeValide = Number.isFinite(duree) && duree >= 0;

  return {
    champs: {
      Organisme: input.organisation,
      'Type d’incident': categorie ? categorie.fr : input.categorie,
      'Service impacté': input.serviceImpacte,
      'Date et heure (UTC+3)': input.dateHeureUtc3,
      'Durée d’interruption (heures)': dureeValide
        ? String(duree)
        : 'À vérifier (durée invalide)',
      'Données sensibles': input.donneesSensibles,
      Périmètre: input.perimetre,
      Contact: input.contact,
      'Actions immédiates': input.actionsImmediatees,
      'Incident de sécurité significatif (Art. 3, Loi 195)': qualification(classification),
      'Règles appliquées': regles.join('\n'),
      'Éléments de preuve à conserver': elementsDePreuve.join('\n'),
    },
    elementsDePreuve,
    regles,
  };
}

export function renderPrintableBody(fiche: FicheExport): string {
  const lignes = Object.entries(fiche.champs)
    .map(
      ([cle, valeur]) =>
        `<tr><th scope="row">${escapeHtml(cle)}</th><td>${escapeHtml(valeur).replace(/\n/g, '<br />')}</td></tr>`,
    )
    .join('\n');

  return `<h1>${escapeHtml(DJ_CERT_CHANNEL.formName)} — préparation assistée (Fiche-DJ)</h1>
  <table>
    ${lignes}
  </table>
  <p class="notice">Outil d’aide indépendant, non officiel. Vérifier chaque champ avant transmission à ${escapeHtml(DJ_CERT_CHANNEL.email)} (${escapeHtml(DJ_CERT_CHANNEL.phone)}). Chiffrement PGP recommandé. Aucune donnée n’a été envoyée ni conservée par cet outil.</p>`;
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
  const lignes = Object.entries(fiche.champs)
    .map(([cle, valeur]) => `${cle} : ${valeur}`)
    .join('\n');

  return {
    to: DJ_CERT_CHANNEL.email,
    subject: `Déclaration d’incident — ${fiche.champs['Organisme']} — ${fiche.champs['Date et heure (UTC+3)']}`,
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
      'Aucun envoi automatique n’a été effectué par Fiche-DJ.',
    ].join('\n'),
  };
}
