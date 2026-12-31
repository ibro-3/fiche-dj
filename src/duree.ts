/** Seuil de l'Art. 3 de la Loi n° 195/AN/25 : strictement plus de 4 heures consécutives. */
export const SEUIL_HEURES = 4;

const MS_PAR_HEURE = 3_600_000;

export type EtatCompteARebours = 'indisponible' | 'normal' | 'alerte' | 'depasse';

export interface CompteARebours {
  etat: EtatCompteARebours;
  ecouleHeures: number;
  /** Temps restant avant le seuil ; négatif une fois le seuil dépassé. */
  restantMs: number;
}

export function dureeValide(heures: number): boolean {
  return Number.isFinite(heures) && heures >= 0;
}

/** Interprète une saisie « datetime-local » comme une heure de Djibouti (UTC+3), quel que soit le fuseau du poste. */
export function instantUtc3(dateHeure: string): number {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(dateHeure)
    ? Date.parse(`${dateHeure}+03:00`)
    : Number.NaN;
}

export function versDateHeureUtc3(instant: number): string {
  return new Date(instant + 3 * MS_PAR_HEURE).toISOString().slice(0, 16);
}

export function heuresEcoulees(debutUtc3: string, maintenant: number): number {
  return (maintenant - instantUtc3(debutUtc3)) / MS_PAR_HEURE;
}

export function compteARebours(debutUtc3: string, maintenant: number): CompteARebours {
  const ecouleHeures = heuresEcoulees(debutUtc3, maintenant);
  if (!dureeValide(ecouleHeures)) {
    return { etat: 'indisponible', ecouleHeures: Number.NaN, restantMs: Number.NaN };
  }
  const restantMs = instantUtc3(debutUtc3) + SEUIL_HEURES * MS_PAR_HEURE - maintenant;
  const etat = restantMs < 0 ? 'depasse' : restantMs <= MS_PAR_HEURE ? 'alerte' : 'normal';
  return { etat, ecouleHeures, restantMs };
}

/** « 04:05:09 » — valeur absolue, pour l'affichage du chronomètre. */
export function formaterChrono(ms: number): string {
  const secondes = Math.floor(Math.abs(ms) / 1000);
  return [Math.floor(secondes / 3600), Math.floor(secondes / 60) % 60, secondes % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

/** « 5 h », « 4 h 15 ». */
export function formaterHeures(heures: number): string {
  const minutes = Math.floor(heures * 60 + 1e-6);
  const reste = minutes % 60;
  return `${Math.floor(minutes / 60)} h${reste ? ` ${String(reste).padStart(2, '0')}` : ''}`;
}
