import { describe, expect, it } from 'vitest';
import type { Classification } from '../src/classifier';
import {
  buildFiche,
  buildJsonExport,
  buildMailDraft,
  renderPrintableBody,
  renderPrintableFiche,
  RUBRIQUES,
} from '../src/fiche';
import { makeInput } from './fixture';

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
    // Libellés et ordre de la fiche Word publiée par DJ-CERT, puis complément Fiche-DJ.
    expect(Object.keys(fiche.champs)).toEqual([
      'Organisme',
      'Nom et prénom du responsable',
      'Fonction',
      'Email',
      'Téléphone',
      'Date de détection (UTC+3)',
      'Type d’incident',
      'État de l’incident',
      'Actif concerné',
      'Description de l’évènement de sécurité',
      'Perte de données',
      'Arrêt d’activité',
      'Endommagement de système',
      'Estimation de la perte financière',
      'Atteinte à l’intégrité aux systèmes ou données',
      'Atteinte à des personnes',
      'Type de preuves',
      'Actions prises par l’équipe IT ou sécurité',
      'Opérateur d’importance vitale (OIV)',
      'Incident de sécurité significatif (Art. 3, Loi 195)',
      'Règles appliquées',
      'Éléments de preuve à conserver',
    ]);
    expect(RUBRIQUES.flatMap((r) => r.champs)).toEqual(Object.keys(fiche.champs));
    expect(fiche.champs['Type d’incident']).toBe('Autre : Perte de service');
    expect(
      buildFiche(makeInput({ categorie: 'vol_donnees' }), makeClassification()).champs[
        'Type d’incident'
      ],
    ).toBe('Vol de données');
    expect(fiche.champs['Date de détection (UTC+3)']).toBe('30/12/2026 14:35');
    expect(fiche.champs['Estimation de la perte financière']).toBe('Non renseigné');
    expect(fiche.champs['Incident de sécurité significatif (Art. 3, Loi 195)']).toBe('OUI');

    expect(
      buildFiche(makeInput(), makeClassification({ significant: false })).champs[
        'Incident de sécurité significatif (Art. 3, Loi 195)'
      ],
    ).toBe('NON');
    expect(
      buildFiche(makeInput(), makeClassification({ significant: false, aVerifier: true }))
        .champs['Incident de sécurité significatif (Art. 3, Loi 195)'],
    ).toBe('À VÉRIFIER');
  });
});

describe('exports de la fiche', () => {
  it('échappe le HTML et produit un JSON valide', () => {
    const fiche = buildFiche(
      makeInput({
        organisation: '<script>alert(1)</script>',
        email: 'a"b',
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
      expect(fiche.champs['Arrêt d’activité']).toBe('À vérifier (durée invalide)');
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
    expect(brouillon.body).toContain('169');
    expect(renderPrintableBody(fiche)).toContain('169');
    expect(brouillon.body).toContain('indépendant');
    expect(brouillon.body).toContain('Organisme fictif B');
  });
});
