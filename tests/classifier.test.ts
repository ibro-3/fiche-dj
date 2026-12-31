import { describe, expect, it } from 'vitest';
import { classifyIncident } from '../src/classifier';
import { makeInput } from './fixture';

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

  it('reste significatif quand la durée suffit, même si l’état des données est inconnu', () => {
    const result = classifyIncident(
      makeInput({ dureeInterruptionHeures: 8, donneesSensibles: 'inconnu' }),
    );
    expect(result.significant).toBe(true);
    expect(result.aVerifier).toBe(false);
  });

  it('reste significatif quand l’intégrité est atteinte, même si la durée est invalide', () => {
    const result = classifyIncident(
      makeInput({ dureeInterruptionHeures: Number.NaN, donneesSensibles: 'oui' }),
    );
    expect(result.significant).toBe(true);
    expect(result.aVerifier).toBe(false);
  });

  it('qualifie dès maintenant un incident OIV en cours estimé à plus de 4 h', () => {
    const enCours = { etatIncident: 'en_cours', dureeInterruptionHeures: 1 } as const;
    const result = classifyIncident(makeInput({ ...enCours, dureeEstimeeHeures: 6 }));
    expect(result.significant).toBe(true);
    expect(result.regles.join(' ')).toContain('susceptible');
    expect(classifyIncident(makeInput({ ...enCours, dureeEstimeeHeures: 4 }))).toMatchObject({
      significant: false,
      aVerifier: false,
    });
  });

  it('demande une vérification si la durée totale d’un incident en cours est inconnue', () => {
    expect(
      classifyIncident(makeInput({ etatIncident: 'en_cours', dureeInterruptionHeures: 1 })),
    ).toMatchObject({ significant: false, aVerifier: true });
  });

  it('ignore l’estimation pour un incident passé ou un organisme non-OIV', () => {
    expect(classifyIncident(makeInput({ dureeEstimeeHeures: 6 })).significant).toBe(false);
    expect(
      classifyIncident(
        makeInput({ isOiv: false, etatIncident: 'en_cours', dureeEstimeeHeures: 6 }),
      ).significant,
    ).toBe(false);
  });

  it('ne confond pas divulgation (confidentialité) et atteinte à l’intégrité', () => {
    const result = classifyIncident(makeInput({ donneesDivulguees: 'oui' }));
    expect(result.significant).toBe(false);
    expect(result.aVerifier).toBe(true);
    expect(result.regles.join(' ')).toContain('confidentialité');
  });
});
