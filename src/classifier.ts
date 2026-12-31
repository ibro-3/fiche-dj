import { SEUIL_HEURES, dureeValide, formaterHeures } from './duree';
import type { DeclarationInput } from './model';

export interface Classification {
  significant: boolean;
  /** Vrai seulement si aucun critère n'est déjà rempli et qu'une information manque. */
  aVerifier: boolean;
  regles: string[];
}

/**
 * Applique la définition de l'« incident de sécurité significatif »
 * (Loi n° 195/AN/25/9ème L, Art. 3) : incident SUSCEPTIBLE d'affecter la continuité
 * d'une infrastructure d'importance vitale pendant plus de 4 h consécutives
 * OU compromettant l'INTÉGRITÉ de données sensibles.
 *
 * Les critères sont alternatifs : dès que l'un est rempli, une inconnue sur
 * l'autre ne suspend pas la qualification (Art. 13 : notifier « sans délai »).
 */
export function classifyIncident(input: DeclarationInput): Classification {
  const duree = input.dureeInterruptionHeures;
  const estimee = input.dureeEstimeeHeures;
  const enCours = input.etatIncident === 'en_cours';
  const constatee = dureeValide(duree);
  const regles: string[] = [];
  let continuite = false;
  let inconnue = false;

  if (!constatee) {
    inconnue = true;
    regles.push(
      'durée invalide (valeur négative, vide ou non numérique) : durée constatée non prise en compte — à corriger.',
    );
  } else if (duree > SEUIL_HEURES) {
    if (input.isOiv) {
      continuite = true;
      regles.push(
        `Continuité de service d’un OIV affectée pendant ${formaterHeures(duree)} (> 4 heures consécutives) : incident de sécurité significatif au sens de l’Art. 3 de la Loi n° 195/AN/25.`,
      );
    } else {
      regles.push(
        `Durée de ${formaterHeures(duree)} (> 4 heures) mais organisme non-OIV : le seuil légal de l’Art. 3 ne s’applique pas ; urgence opérationnelle à apprécier avec DJ-CERT.`,
      );
    }
  } else {
    regles.push(
      `Durée constatée de ${formaterHeures(duree)} (≤ 4 heures) : seuil de continuité de l’Art. 3 non atteint à ce stade.`,
    );
  }

  if (enCours && input.isOiv && !continuite) {
    if (!dureeValide(estimee)) {
      inconnue = true;
      regles.push(
        'Incident en cours, durée totale estimée inconnue : l’Art. 3 vise l’incident « susceptible » d’affecter le service plus de 4 heures — estimer la durée avec l’équipe technique.',
      );
    } else if (estimee > SEUIL_HEURES) {
      continuite = true;
      regles.push(
        `Incident en cours, durée totale estimée à ${formaterHeures(estimee)} : susceptible d’affecter la continuité d’un OIV plus de 4 heures consécutives, donc significatif au sens de l’Art. 3, sans attendre que le seuil soit écoulé.`,
      );
    } else {
      regles.push(
        `Incident en cours, durée totale estimée à ${formaterHeures(estimee)} (≤ 4 heures) : dépassement du seuil non prévu — réévaluer si la situation change.`,
      );
    }
  }

  const integrite = input.donneesSensibles === 'oui';
  if (integrite) {
    regles.push(
      'Intégrité de données sensibles compromise (modification, altération ou destruction) : incident de sécurité significatif au sens de l’Art. 3.',
    );
  } else if (input.donneesSensibles === 'non') {
    regles.push('Aucune atteinte déclarée à l’intégrité de données sensibles.');
  } else {
    inconnue = true;
    regles.push(
      'Intégrité de données sensibles : inconnu — à vérifier (Art. 3).',
    );
  }

  if (input.donneesDivulguees === 'oui') {
    inconnue = true;
    regles.push(
      'Données sensibles divulguées ou volées : atteinte à la confidentialité. L’Art. 3 vise l’intégrité et ne la mentionne pas expressément — qualification à faire confirmer par DJ-CERT, sans retarder la déclaration.',
    );
  } else if (input.donneesDivulguees === 'inconnu') {
    regles.push(
      'Divulgation ou vol de données sensibles : inconnu — à préciser dans la fiche.',
    );
  }

  const significant = continuite || integrite;
  return { significant, aVerifier: !significant && inconnue, regles };
}
