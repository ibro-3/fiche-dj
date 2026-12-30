import { describe, expect, it } from 'vitest';
import { INCIDENT_CATEGORIES, type DeclarationInput } from '../src/model';
import { buildEvidenceChecklist } from '../src/evidence';

function makeInput(categorie: DeclarationInput['categorie']): DeclarationInput {
  return {
    organisation: 'Organisme fictif A',
    isOiv: true,
    serviceImpacte: 'Portail de service fictif',
    categorie,
    dateHeureUtc3: '2026-12-30T14:30',
    dureeInterruptionHeures: 3,
    donneesSensibles: 'non',
    perimetre: 'Serveur de démonstration',
    contact: 'admin@exemple.invalide',
    actionsImmediatees: 'Isolation du serveur',
  };
}

const BASE_ITEMS = [
  'Ne pas effacer les messages ni les journaux',
  'Captures d’écran horodatées',
  'Noter le nom du compte, le numéro ou le domaine concerné',
  'Inventaire des équipements et comptes affectés',
  'Conserver une copie hors ligne des sauvegardes',
];

describe('buildEvidenceChecklist', () => {
  it('couvre les conseils ANC et ajoute les preuves propres au phishing', () => {
    const result = buildEvidenceChecklist(makeInput('phishing'));
    expect(result.slice(0, BASE_ITEMS.length)).toEqual(BASE_ITEMS);
    expect(result).toContain('Enregistrer le SMS ou l’en-tête du courriel complet');
  });

  it('ajoute les éléments de restauration pour un ransomware', () => {
    expect(buildEvidenceChecklist(makeInput('ransomware'))).toContain(
      'Conserver un échantillon chiffré et la note de restauration',
    );
  });

  it('ajoute le relevé de disponibilité pour une perte de service', () => {
    expect(buildEvidenceChecklist(makeInput('perte_de_service'))).toContain(
      'Relevé de disponibilité et heure de rétablissement',
    );
  });

  it('ne produit aucun doublon pour les 7 catégories', () => {
    for (const category of INCIDENT_CATEGORIES) {
      const result = buildEvidenceChecklist(makeInput(category.id));
      expect(new Set(result).size).toBe(result.length);
    }
  });

  it('ne lève pas d’erreur pour une catégorie inconnue', () => {
    const result = buildEvidenceChecklist(
      makeInput('inexistant' as DeclarationInput['categorie']),
    );
    expect(result).toEqual(BASE_ITEMS);
  });
});
