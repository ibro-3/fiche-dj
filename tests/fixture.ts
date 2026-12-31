import type { DeclarationInput } from '../src/model';

export function makeInput(overrides: Partial<DeclarationInput> = {}): DeclarationInput {
  return {
    organisation: 'Organisme fictif A',
    responsable: 'Responsable fictif',
    fonction: 'Responsable informatique',
    email: 'admin@exemple.invalide',
    telephone: '',
    dateDetectionUtc3: '2026-12-30T14:35',
    etatIncident: 'passe',
    isOiv: true,
    serviceImpacte: 'Portail de service fictif',
    categorie: 'perte_de_service',
    dateHeureUtc3: '2026-12-30T14:30',
    dureeInterruptionHeures: 3,
    dureeEstimeeHeures: Number.NaN,
    donneesSensibles: 'non',
    donneesDivulguees: 'non',
    perimetre: 'Serveur de démonstration',
    description: 'Panne fictive',
    endommagement: '',
    perteFinanciere: '',
    atteintePersonnes: '',
    typesPreuves: 'Journaux',
    actionsImmediatees: 'Isolation du serveur',
    ...overrides,
  };
}
