import type { DeclarationInput } from './model';

export interface Scenario {
  id: string;
  titre: string;
  input: DeclarationInput;
  attenduSignificatif: boolean;
  extraitAttendu: string;
}

export const SCENARIOS: readonly Scenario[] = [
  {
    id: 'perte-de-service-3h',
    titre: 'Perte de service OIV — 3 h',
    input: {
      organisation: 'Organisme fictif A (OIV)',
      isOiv: true,
      serviceImpacte: 'Portail de démonstration',
      categorie: 'perte_de_service',
      dateHeureUtc3: '2026-12-30T14:30',
      dureeInterruptionHeures: 3,
      donneesSensibles: 'non',
      perimetre: 'Serveur de test A',
      contact: 'admin-a@exemple.invalide',
      actionsImmediatees: 'Bascule vers le site de secours et diagnostic',
    },
    attenduSignificatif: false,
    extraitAttendu: '4 heures',
  },
  {
    id: 'perte-de-service-5h',
    titre: 'Perte de service OIV — 5 h',
    input: {
      organisation: 'Organisme fictif A (OIV)',
      isOiv: true,
      serviceImpacte: 'Portail de démonstration',
      categorie: 'perte_de_service',
      dateHeureUtc3: '2026-12-30T14:30',
      dureeInterruptionHeures: 5,
      donneesSensibles: 'non',
      perimetre: 'Serveur de test A',
      contact: 'admin-a@exemple.invalide',
      actionsImmediatees: 'Bascule vers le site de secours et diagnostic',
    },
    attenduSignificatif: true,
    extraitAttendu: '5',
  },
  {
    id: 'divulgation-sans-panne',
    titre: 'Divulgation de données sensibles sans interruption',
    input: {
      organisation: 'Organisme fictif B',
      isOiv: true,
      serviceImpacte: 'Base de données de démonstration',
      categorie: 'divulgation_information',
      dateHeureUtc3: '2026-12-30T16:00',
      dureeInterruptionHeures: 0,
      donneesSensibles: 'oui',
      perimetre: 'Table de test contenant des champs sensibles fictifs',
      contact: 'admin-b@exemple.invalide',
      actionsImmediatees: 'Révocation des accès et conservation des journaux',
    },
    attenduSignificatif: true,
    extraitAttendu: 'données sensibles',
  },
];
