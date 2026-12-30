import { describe, expect, it } from 'vitest';
import type { Classification } from '../src/classifier';
import type { DeclarationInput } from '../src/model';
import {
  buildFiche,
  buildJsonExport,
  buildMailDraft,
  renderPrintableBody,
  renderPrintableFiche,
} from '../src/fiche';

function makeInput(overrides: Partial<DeclarationInput> = {}): DeclarationInput {
  return {
    organisation: 'Organisme fictif A',
    isOiv: true,
    serviceImpacte: 'Portail de service fictif',
    categorie: 'perte_de_service',
    dateHeureUtc3: '2026-12-30T14:30',
    dureeInterruptionHeures: 5,
    donneesSensibles: 'non',
    perimetre: 'Serveur de démonstration',
    contact: 'admin@exemple.invalide',
    actionsImmediatees: 'Isolation du serveur',
    ...overrides,
  };
}

function makeClassification(overrides: Partial<Classification> = {}): Classification {
  return {
    significant: true,
    aVerifier: false,
    regles: [
      'Continuité de service d’un OIV affectée pendant 5 h (> 4 heures consécutives) : incident de sécurité significatif au sens de l’Art. 3 de la Loi n° 195/AN/25.',
    ],
    ...overrides,
  };
}

describe('buildFiche', () => {
  it('mappe les champs de la fiche DJ-CERT et la qualification légale', () => {
    const fiche = buildFiche(makeInput(), makeClassification());
    expect(Object.keys(fiche.champs)).toEqual([
      'Organisme',
      'Type d’incident',
      'Service impacté',
      'Date et heure (UTC+3)',
      'Durée d’interruption (heures)',
      'Données sensibles',
      'Périmètre',
      'Contact',
      'Actions immédiates',
      'Incident de sécurité significatif (Art. 3, Loi 195)',
      'Règles appliquées',
      'Éléments de preuve à conserver',
    ]);
    expect(fiche.champs['Type d’incident']).toBe('Perte de service');
    expect(fiche.champs['Incident de sécurité significatif (Art. 3, Loi 195)']).toBe('OUI');

    expect(
      buildFiche(makeInput(), makeClassification({ significant: false })).champs[
        'Incident de sécurité significatif (Art. 3, Loi 195)'
      ],
    ).toBe('NON');
    expect(
      buildFiche(makeInput(), makeClassification({ significant: true, aVerifier: true }))
        .champs['Incident de sécurité significatif (Art. 3, Loi 195)'],
    ).toBe('À VÉRIFIER');
  });
});

describe('exports de la fiche', () => {
  it('échappe le HTML et produit un JSON valide', () => {
    const fiche = buildFiche(
      makeInput({
        organisation: '<script>alert(1)</script>',
        contact: 'a"b',
      }),
      makeClassification(),
    );
    const html = renderPrintableFiche(fiche);
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(JSON.parse(buildJsonExport(fiche))).toEqual(fiche);
  });

  it('inclut le titre et la mention d’indépendance dans le corps imprimable échappé', () => {
    const fiche = buildFiche(
      makeInput({ organisation: '<img src=x onerror=1>' }),
      makeClassification(),
    );
    const corps = renderPrintableBody(fiche);
    expect(corps).toContain('<h1>');
    expect(corps).toContain('Fiche de déclaration d&#39;incident');
    expect(corps).toContain('Outil d’aide indépendant, non officiel');
    expect(corps).toContain('&lt;img src=x onerror=1&gt;');
    expect(corps).not.toContain('<img src=x onerror=1>');
    expect(renderPrintableFiche(fiche)).toContain(corps);
  });

  it('n’exporte jamais une durée invalide en texte brut (NaN ou négative)', () => {
    for (const duree of [Number.NaN, -1]) {
      const fiche = buildFiche(
        makeInput({ dureeInterruptionHeures: duree }),
        makeClassification({ significant: false, aVerifier: true, regles: ['durée invalide'] }),
      );
      expect(fiche.champs['Durée d’interruption (heures)']).toBe(
        'À vérifier (durée invalide)',
      );
      expect(buildJsonExport(fiche)).not.toContain('NaN');
      expect(buildMailDraft(fiche).body).not.toContain('NaN');
    }
  });

  it('prépare un brouillon de courriel sans envoi automatique et cite PGP', () => {
    const fiche = buildFiche(
      makeInput({ organisation: 'Organisme fictif B' }),
      makeClassification(),
    );
    const brouillon = buildMailDraft(fiche);
    expect(brouillon.to).toBe('signalement@cert.gouv.dj');
    expect(brouillon.subject).toContain('Déclaration d’incident');
    expect(brouillon.body).toContain('PGP');
    expect(brouillon.body).toContain('indépendant');
    expect(brouillon.body).toContain('Organisme fictif B');
  });
});
