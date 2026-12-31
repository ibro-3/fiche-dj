import { describe, expect, it } from 'vitest';
import { classifyIncident } from '../src/classifier';
import { INCIDENT_CATEGORIES } from '../src/model';
import { SCENARIOS } from '../src/scenarios';

describe('SCENARIOS synthétiques', () => {
  it('propose cinq scénarios uniques et valides', () => {
    expect(SCENARIOS.length).toBe(5);
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(5);
    for (const scenario of SCENARIOS) {
      expect(INCIDENT_CATEGORIES.map((c) => c.id)).toContain(scenario.input.categorie);
      expect(scenario.input.dateHeureUtc3.trim().length).toBeGreaterThan(0);
    }
  });

  it('produit la qualification attendue pour chaque scénario', () => {
    for (const scenario of SCENARIOS) {
      const result = classifyIncident(scenario.input);
      const obtenu = result.significant
        ? 'significatif'
        : result.aVerifier
          ? 'a_verifier'
          : 'non_significatif';
      expect(obtenu, scenario.id).toBe(scenario.attendu);
      expect(result.regles.join(' '), scenario.id).toContain(scenario.extraitAttendu);
    }
  });

  it('n’utilise aucune donnée réelle (numéro de téléphone ou domaine .dj)', () => {
    for (const scenario of SCENARIOS) {
      const texte = Object.values(scenario.input).join(' ');
      expect(texte).not.toMatch(/\.dj\b/i);
      expect(texte).not.toMatch(/\+?253[\s.-]?\d{2}/);
    }
  });
});
