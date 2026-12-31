import { describe, expect, it } from 'vitest';
import {
  DJ_CERT_CHANNEL,
  INCIDENT_CATEGORIES,
  UI_LABELS,
} from '../src/model';

describe('domaine Fiche-DJ', () => {
  it('couvre les 7 catégories du site DJ-CERT et les cases de la fiche officielle', () => {
    expect(INCIDENT_CATEGORIES.map((c) => c.fr)).toEqual([
      'Malware',
      'Phishing ou hameçonnage',
      'DoS/DDoS',
      'Accès non autorisé',
      'Perte de service',
      'Divulgation d’information',
      'Ransomware',
      'Défacement de site web',
      'Vol de données',
    ]);
    expect(INCIDENT_CATEGORIES.flatMap((c) => c.caseOfficielle ?? []).sort()).toEqual([
      'DDoS',
      'Infection virale',
      'Intrusion Phishing',
      'Ransomware',
      'Vol de données',
      'Web defacement',
    ]);
  });

  it('fournit un libellé somali pour chaque catégorie', () => {
    for (const category of INCIDENT_CATEGORIES) {
      expect(category.so.trim().length).toBeGreaterThan(0);
    }
  });

  it('référence le canal officiel DJ-CERT', () => {
    expect(DJ_CERT_CHANNEL.email).toBe('signalement@cert.gouv.dj');
    expect(DJ_CERT_CHANNEL.phone).toBe('+253 21 44 44 00');
    expect(DJ_CERT_CHANNEL.formName).toBe('Fiche de déclaration d\'incident');
  });

  it('garde les libellés français et somalis alignés', () => {
    expect(Object.keys(UI_LABELS.fr)).toEqual(Object.keys(UI_LABELS.so));
    expect(Object.keys(UI_LABELS.fr).length).toBeGreaterThan(0);
  });
});
