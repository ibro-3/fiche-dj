import { describe, expect, it } from 'vitest';
import {
  compteARebours,
  formaterChrono,
  formaterHeures,
  versDateHeureUtc3,
} from '../src/duree';

const DEBUT = '2026-12-31T08:00';
const a = (heure: string): number => Date.parse(`2026-12-31T${heure}+03:00`);

describe('compte à rebours des 4 heures', () => {
  it('lit la saisie en UTC+3 et calcule le temps restant', () => {
    expect(compteARebours(DEBUT, Date.parse('2026-12-31T06:00:00Z'))).toEqual({
      etat: 'normal',
      ecouleHeures: 1,
      restantMs: 3 * 3_600_000,
    });
  });

  it('alerte dans la dernière heure et ne dépasse que strictement après 4 h', () => {
    expect(compteARebours(DEBUT, a('10:59:59')).etat).toBe('normal');
    expect(compteARebours(DEBUT, a('11:00:00')).etat).toBe('alerte');
    expect(compteARebours(DEBUT, a('12:00:00')).etat).toBe('alerte');
    expect(compteARebours(DEBUT, a('12:00:01')).etat).toBe('depasse');
  });

  it('est indisponible pour un début vide ou futur', () => {
    expect(compteARebours('', a('09:00:00')).etat).toBe('indisponible');
    expect(compteARebours(DEBUT, a('07:00:00')).etat).toBe('indisponible');
  });

  it('formate le chronomètre, les durées et l’heure de Djibouti', () => {
    expect(formaterChrono(-3_909_000)).toBe('01:05:09');
    expect(formaterHeures(5)).toBe('5 h');
    expect(formaterHeures(4.25)).toBe('4 h 15');
    expect(versDateHeureUtc3(Date.parse('2026-12-31T22:30:00Z'))).toBe('2027-01-01T01:30');
  });
});
