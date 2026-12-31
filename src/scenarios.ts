import { versDateHeureUtc3 } from './duree';
import type { DeclarationInput } from './model';

export type Qualification = 'significatif' | 'non_significatif' | 'a_verifier';

export interface Scenario {
  id: string;
  titre: string;
  input: DeclarationInput;
  /** Incident en direct : le début est recalculé à « maintenant − N heures » au chargement. */
  debutIlYAHeures?: number;
  attendu: Qualification;
  extraitAttendu: string;
}

const PANNE: DeclarationInput = {
  organisation: 'Organisme fictif A (OIV)',
  responsable: 'Responsable fictif A',
  fonction: 'Responsable informatique',
  email: 'admin-a@exemple.invalide',
  telephone: '',
  dateDetectionUtc3: '2026-12-30T14:35',
  etatIncident: 'passe',
  isOiv: true,
  serviceImpacte: 'Portail de démonstration',
  categorie: 'perte_de_service',
  dateHeureUtc3: '2026-12-30T14:30',
  dureeInterruptionHeures: 3,
  dureeEstimeeHeures: Number.NaN,
  donneesSensibles: 'non',
  donneesDivulguees: 'non',
  perimetre: 'Serveur de test A',
  description: 'Le portail ne répond plus après une panne du serveur principal.',
  endommagement: 'Aucun constaté',
  perteFinanciere: '',
  atteintePersonnes: 'Aucune',
  typesPreuves: 'Journaux système, captures d’écran',
  actionsImmediatees: 'Bascule vers le site de secours et diagnostic',
};

const DONNEES: DeclarationInput = {
  ...PANNE,
  organisation: 'Organisme fictif B',
  responsable: 'Responsable fictif B',
  email: 'admin-b@exemple.invalide',
  serviceImpacte: 'Base de données de démonstration',
  dateDetectionUtc3: '2026-12-30T16:20',
  dateHeureUtc3: '2026-12-30T16:00',
  dureeInterruptionHeures: 0,
  perimetre: 'Table de test contenant des champs sensibles fictifs',
  typesPreuves: 'Journaux d’accès',
  actionsImmediatees: 'Révocation des accès et conservation des journaux',
};

export const SCENARIOS: readonly Scenario[] = [
  {
    id: 'perte-de-service-3h',
    titre: 'Perte de service OIV — 3 h',
    input: PANNE,
    attendu: 'non_significatif',
    extraitAttendu: '4 heures',
  },
  {
    id: 'perte-de-service-5h',
    titre: 'Perte de service OIV — 5 h',
    input: { ...PANNE, dureeInterruptionHeures: 5 },
    attendu: 'significatif',
    extraitAttendu: '5 h',
  },
  {
    id: 'panne-en-cours',
    titre: 'Panne OIV en cours — depuis 1 h, estimée à 6 h',
    input: {
      ...PANNE,
      etatIncident: 'en_cours',
      dureeInterruptionHeures: 1,
      dureeEstimeeHeures: 6,
    },
    debutIlYAHeures: 1,
    attendu: 'significatif',
    extraitAttendu: 'susceptible',
  },
  {
    id: 'alteration-sans-panne',
    titre: 'Données sensibles altérées, sans panne',
    input: {
      ...DONNEES,
      categorie: 'acces_non_autorise',
      donneesSensibles: 'oui',
      description: 'Des enregistrements ont été modifiés par un compte non autorisé.',
    },
    attendu: 'significatif',
    extraitAttendu: 'Intégrité de données sensibles compromise',
  },
  {
    id: 'divulgation-sans-panne',
    titre: 'Données sensibles divulguées, sans panne',
    input: {
      ...DONNEES,
      categorie: 'divulgation_information',
      donneesDivulguees: 'oui',
      description: 'Une copie de la table a été rendue accessible sans autorisation.',
    },
    attendu: 'a_verifier',
    extraitAttendu: 'confidentialité',
  },
];

/** Données du scénario, avec un début récent si l'incident est « en direct ». */
export function donneesScenario(scenario: Scenario, maintenant: number): DeclarationInput {
  if (scenario.debutIlYAHeures === undefined) return scenario.input;
  const debut = versDateHeureUtc3(maintenant - scenario.debutIlYAHeures * 3_600_000);
  return { ...scenario.input, dateHeureUtc3: debut, dateDetectionUtc3: debut };
}
