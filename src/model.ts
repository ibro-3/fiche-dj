export type IncidentCategory =
  | 'malware'
  | 'phishing'
  | 'dos_ddos'
  | 'acces_non_autorise'
  | 'perte_de_service'
  | 'divulgation_information'
  | 'ransomware';

export type YesNoUnknown = 'oui' | 'non' | 'inconnu';

export interface DeclarationInput {
  organisation: string;
  isOiv: boolean;
  serviceImpacte: string;
  categorie: IncidentCategory;
  dateHeureUtc3: string;
  dureeInterruptionHeures: number;
  donneesSensibles: YesNoUnknown;
  perimetre: string;
  contact: string;
  actionsImmediatees: string;
}

export const INCIDENT_CATEGORIES: readonly {
  id: IncidentCategory;
  fr: string;
  so: string;
}[] = [
  { id: 'malware', fr: 'Malware', so: 'Software waxyeello leh' },
  { id: 'phishing', fr: 'Phishing ou hameçonnage', so: 'Dhagar-qabasho (Phishing)' },
  { id: 'dos_ddos', fr: 'DoS/DDoS', so: 'Adeeg la xannibay (DoS/DDoS)' },
  { id: 'acces_non_autorise', fr: 'Accès non autorisé', so: 'Gelitaan aan fasax lahayn' },
  { id: 'perte_de_service', fr: 'Perte de service', so: 'Adeeg oo joogsaday' },
  {
    id: 'divulgation_information',
    fr: 'Divulgation d’information',
    so: 'Xog daatay',
  },
  { id: 'ransomware', fr: 'Ransomware', so: 'Madax-furasho (Ransomware)' },
];

export const DJ_CERT_CHANNEL = {
  email: 'signalement@cert.gouv.dj',
  phone: '+253 21 44 44 00',
  formName: 'Fiche de déclaration d\'incident',
} as const;

export const UI_LABELS: Record<'fr' | 'so', Record<string, string>> = {
  fr: {
    titre: 'Fiche-DJ — Assistant de déclaration d’incident',
    declaration: 'Déclaration',
    brouillon: 'Brouillon de courriel',
    sousTitre:
      'Outil d’aide indépendant, non officiel : préparez votre déclaration pour DJ-CERT sans rien oublier.',
    organisation: 'Organisme / structure',
    isOiv: 'Exploitant d’importance vitale (OIV)',
    serviceImpacte: 'Service impacté',
    categorie: 'Type d’incident',
    dateHeureUtc3: 'Date et heure de début (UTC+3)',
    dureeInterruptionHeures: 'Durée d’interruption (heures)',
    donneesSensibles: 'Intégrité de données sensibles compromise ?',
    perimetre: 'Périmètre / équipements concernés',
    contact: 'Contact de l’équipe technique',
    actionsImmediatees: 'Actions immédiates engagées',
    oui: 'Oui',
    non: 'Non',
    inconnu: 'Inconnu',
    classification: 'Qualification (Art. 3, Loi n° 195/AN/25)',
    regles: 'Règles appliquées',
    preuves: 'Éléments de preuve à conserver',
    scenarios: 'Charger un scénario synthétique',
    imprimer: 'Enregistrer la fiche en PDF',
    json: 'Exporter en JSON',
    courriel: 'Préparer le courriel (PGP)',
    copier: 'Copier le brouillon',
    langue: 'Langue',
    avertissement:
      'Aucune donnée n’est envoyée ni conservée. Vérifiez la fiche avant tout envoi à DJ-CERT ; le chiffrement PGP est recommandé.',
  },
  so: {
    titre: 'Fiche-DJ — Kaaliyaha warbixinta dhacdada',
    declaration: 'Warbixin',
    brouillon: 'Qoraalka iimeylka',
    sousTitre:
      'Qalab madax-bannaan oo aan rasmi ahayn: u diyaari warbixintaada DJ-CERT adoon waxba ilaawin.',
    organisation: 'Hay’adda / Ururka',
    isOiv: 'Ma tahay kaabayaal muhiim ah (OIV)?',
    serviceImpacte: 'Adeegga saameeyay',
    categorie: 'Nooca dhacdada',
    dateHeureUtc3: 'Taariikhda iyo saacadda bilowga (UTC+3)',
    dureeInterruptionHeures: 'Muddada hakinta (saacadood)',
    donneesSensibles: 'Xogta xasaasiga ah ma waxyeellowday?',
    perimetre: 'Baaxadda / qalabka saameeyay',
    contact: 'Qofka lala xiriirayo ee farsamada',
    actionsImmediatees: 'Tallaabooyinkii degdegga ahaa',
    oui: 'Haa',
    non: 'Maya',
    inconnu: 'Aan la aqoon',
    classification: 'Qiimaynta (Qod. 3, Sharciga 195/AN/25)',
    regles: 'Xeerarka la codsaday',
    preuves: 'Caddeynta la hayo',
    scenarios: 'Soo qaado tusaale macmal ah',
    imprimer: 'U kaydi warbixinta PDF',
    json: 'U dhoofi JSON',
    courriel: 'Diyaari iimeylka (PGP)',
    copier: 'Nuqul ka qaado qoraalka',
    langue: 'Luqadda',
    avertissement:
      'Xogta lama diro lama kaydiyo. Hubi warbixinta ka hor intaadan u dirin DJ-CERT; PGP ayaa lagula talinayaa.',
  },
};
