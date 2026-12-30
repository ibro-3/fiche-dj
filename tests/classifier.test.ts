import { describe, expect, it } from 'vitest';
import type { DeclarationInput } from '../src/model';
import { classifyIncident } from '../src/classifier';

function makeInput(overrides: Partial<DeclarationInput> = {}): DeclarationInput {
  return {
    organisation: 'Organisme fictif A',
    isOiv: true,
    serviceImpacte: 'Portail de service fictif',
    categorie: 'perte_de_service',
    dateHeureUtc3: '2026-12-30T14:30',
    dureeInterruptionHeures: 3,
    donneesSensibles: 'non',
    perimetre: 'Serveur de démonstration',
    contact: 'admin@exemple.invalide',
    actionsImmediatees: 'Isolation du serveur',
    ...overrides,
  };
}

describe('classifyIncident — Loi 195 Art. 3', () => {
  it('ne qualifie pas un incident OIV de 3 h sans données sensibles', () => {
    const result = classifyIncident(makeInput());
    expect(result.significant).toBe(false);
    expect(result.aVerifier).toBe(false);
    expect(result.regles.join(' ')).toContain('4 heures');
  });

  it('qualifie un incident OIV de 5 h comme significatif', () => {
    const result = classifyIncident(makeInput({ dureeInterruptionHeures: 5 }));
    expect(result.significant).toBe(true);
    expect(result.regles.join(' ')).toContain('Art. 3');
    expect(result.regles.join(' ')).toContain('5');
  });

  it('qualifie une compromission de données sensibles sans interruption', () => {
    const result = classifyIncident(
      makeInput({ dureeInterruptionHeures: 0, donneesSensibles: 'oui' }),
    );
    expect(result.significant).toBe(true);
    expect(result.regles.join(' ')).toContain('données sensibles');
  });

  it('applique une frontière stricte à 4 heures', () => {
    expect(classifyIncident(makeInput({ dureeInterruptionHeures: 4 })).significant).toBe(
      false,
    );
    expect(classifyIncident(makeInput({ dureeInterruptionHeures: 4.1 })).significant).toBe(
      true,
    );
  });

  it('exige une vérification quand les données sensibles sont inconnues', () => {
    const result = classifyIncident(makeInput({ donneesSensibles: 'inconnu' }));
    expect(result.significant).toBe(false);
    expect(result.aVerifier).toBe(true);
    expect(result.regles.join(' ')).toContain('inconnu');
  });

  it('n’applique pas le seuil légal aux non-OIV mais signale l’urgence opérationnelle', () => {
    const result = classifyIncident(
      makeInput({ isOiv: false, dureeInterruptionHeures: 5 }),
    );
    expect(result.significant).toBe(false);
    expect(result.aVerifier).toBe(false);
    const regles = result.regles.join(' ');
    expect(regles).toContain('OIV');
    expect(regles).toContain('urgence opérationnelle');
  });

  it('signale une durée invalide sans classer ni lever d’erreur', () => {
    for (const duree of [-1, Number.NaN]) {
      const result = classifyIncident(makeInput({ dureeInterruptionHeures: duree }));
      expect(result.significant).toBe(false);
      expect(result.aVerifier).toBe(true);
      expect(result.regles.join(' ')).toContain('durée invalide');
    }
  });
});
