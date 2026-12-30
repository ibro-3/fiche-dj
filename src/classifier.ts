import type { DeclarationInput } from './model';

export interface Classification {
  significant: boolean;
  aVerifier: boolean;
  regles: string[];
}

/**
 * Applique la définition légale de l'« incident de sécurité significatif »
 * (Loi n° 195/AN/25/9ème L, Art. 3) : > 4 h consécutives sur une infrastructure
 * d'importance vitale OU compromission de l'intégrité de données sensibles.
 */
export function classifyIncident(input: DeclarationInput): Classification {
  const duree = input.dureeInterruptionHeures;
  const dureeValide = Number.isFinite(duree) && duree >= 0;
  const regles: string[] = [];

  if (!dureeValide) {
    regles.push(
      'durée invalide (valeur négative, vide ou non numérique) : seuil de l’Art. 3 non appliqué — corriger avant déclaration.',
    );
  }

  const depassementQuatreHeures = dureeValide && input.isOiv && duree > 4;
  if (depassementQuatreHeures) {
    regles.push(
      `Continuité de service d’un OIV affectée pendant ${duree} h (> 4 heures consécutives) : incident de sécurité significatif au sens de l’Art. 3 de la Loi n° 195/AN/25.`,
    );
  } else if (dureeValide && !input.isOiv && duree > 4) {
    regles.push(
      `Durée de ${duree} h > 4 h mais organisme non-OIV : le seuil légal de l’Art. 3 ne s’applique pas ; urgence opérationnelle à apprécier avec DJ-CERT.`,
    );
  } else if (dureeValide) {
    regles.push(
      `Durée de ${duree} h (≤ 4 heures) : seuil de continuité de l’Art. 3 non atteint.`,
    );
  }

  const donneesCompromises = input.donneesSensibles === 'oui';
  if (donneesCompromises) {
    regles.push(
      'Intégrité de données sensibles compromise : incident de sécurité significatif au sens de l’Art. 3.',
    );
  } else if (input.donneesSensibles === 'non') {
    regles.push('Aucune atteinte déclarée à l’intégrité de données sensibles.');
  } else {
    regles.push(
      'Intégrité de données sensibles : inconnu — vérifier avant de conclure (Art. 3).',
    );
  }

  return {
    significant: depassementQuatreHeures || donneesCompromises,
    aVerifier: !dureeValide || input.donneesSensibles === 'inconnu',
    regles,
  };
}
