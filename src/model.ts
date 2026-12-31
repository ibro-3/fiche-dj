export type IncidentCategory =
  | 'malware'
  | 'phishing'
  | 'dos_ddos'
  | 'acces_non_autorise'
  | 'perte_de_service'
  | 'divulgation_information'
  | 'ransomware'
  | 'web_defacement'
  | 'vol_donnees';

export type YesNoUnknown = 'oui' | 'non' | 'inconnu';

export type EtatIncident = 'en_cours' | 'passe';

export interface DeclarationInput {
  organisation: string;
  responsable: string;
  fonction: string;
  email: string;
  telephone: string;
  dateDetectionUtc3: string;
  etatIncident: EtatIncident;
  isOiv: boolean;
  serviceImpacte: string;
  categorie: IncidentCategory;
  /** Début de l'incident ; début de l'interruption si le service est coupé. */
  dateHeureUtc3: string;
  dureeInterruptionHeures: number;
  /** Durée totale estimée, pour un incident en cours. NaN si inconnue. */
  dureeEstimeeHeures: number;
  /** Atteinte à l'INTÉGRITÉ de données sensibles (critère de l'Art. 3). */
  donneesSensibles: YesNoUnknown;
  /** Atteinte à la CONFIDENTIALITÉ (divulgation, vol). */
  donneesDivulguees: YesNoUnknown;
  perimetre: string;
  description: string;
  endommagement: string;
  perteFinanciere: string;
  atteintePersonnes: string;
  typesPreuves: string;
  actionsImmediatees: string;
}

export const INCIDENT_CATEGORIES: readonly {
  id: IncidentCategory;
  fr: string;
  so: string;
  /** Case correspondante de la fiche Word officielle ; absente → « Autre ». */
  caseOfficielle?: string;
}[] = [
  { id: 'malware', fr: 'Malware', so: 'Software waxyeello leh', caseOfficielle: 'Infection virale' },
  { id: 'phishing', fr: 'Phishing ou hameçonnage', so: 'Dhagar-qabasho (Phishing)', caseOfficielle: 'Intrusion Phishing' },
  { id: 'dos_ddos', fr: 'DoS/DDoS', so: 'Adeeg la xannibay (DoS/DDoS)', caseOfficielle: 'DDoS' },
  { id: 'acces_non_autorise', fr: 'Accès non autorisé', so: 'Gelitaan aan fasax lahayn' },
  { id: 'perte_de_service', fr: 'Perte de service', so: 'Adeeg oo joogsaday' },
  {
    id: 'divulgation_information',
    fr: 'Divulgation d’information',
    so: 'Xog daatay',
  },
  { id: 'ransomware', fr: 'Ransomware', so: 'Madax-furasho (Ransomware)', caseOfficielle: 'Ransomware' },
  { id: 'web_defacement', fr: 'Défacement de site web', so: 'Bogga internetka oo la beddelay', caseOfficielle: 'Web defacement' },
  { id: 'vol_donnees', fr: 'Vol de données', so: 'Xog la xaday', caseOfficielle: 'Vol de données' },
];

export const DJ_CERT_CHANNEL = {
  email: 'signalement@cert.gouv.dj',
  phone: '+253 21 44 44 00',
  formName: 'Fiche de déclaration d\'incident',
} as const;

export const RAPPEL_ART_169 =
  'Opérateurs de communications électroniques uniquement : l’art. 169 du Code numérique impose en plus d’informer l’autorité chargée de la cybersécurité et l’Autorité de régulation, par courrier recommandé avec accusé de réception, dès connaissance d’une atteinte ayant un impact significatif. Cet outil ne remplace pas ce courrier.';

export const UI_LABELS: Record<'fr' | 'so', Record<string, string>> = {
  fr: {
    titre: 'Fiche-DJ — Assistant de déclaration d’incident',
    declaration: 'Déclaration',
    brouillon: 'Brouillon de courriel',
    sousTitre:
      'Outil d’aide indépendant, non officiel : préparez votre déclaration pour DJ-CERT sans rien oublier.',
    organisation: 'Organisme / structure',
    isOiv: 'Opérateur d’importance vitale (OIV)',
    contactTitre: '1. Contact',
    detailsTitre: '2. Détails sur l’incident',
    impactTitre: '3. Impact',
    suiteTitre: '4. Preuves et actions',
    responsable: 'Nom et prénom du responsable',
    fonction: 'Fonction',
    email: 'Email',
    telephone: 'Téléphone',
    dateDetectionUtc3: 'Date de détection (UTC+3)',
    etatIncident: 'État de l’incident',
    en_cours: 'En cours',
    passe: 'Passé',
    interruptionEnCours: 'Service actuellement interrompu (lance le compte à rebours)',
    dureeEstimeeHeures: 'Durée totale estimée (heures), si en cours',
    aideEstimee: 'Laisser vide si inconnue.',
    donneesDivulguees: 'Données sensibles divulguées ou volées ?',
    description: 'Description de l’évènement de sécurité',
    endommagement: 'Endommagement de système',
    perteFinanciere: 'Estimation de la perte financière',
    atteintePersonnes: 'Atteinte à des personnes',
    typesPreuves: 'Type de preuves (log, capture d’écran, etc.)',
    compteTitre: 'Compte à rebours des 4 heures (Art. 3)',
    serviceImpacte: 'Actif ou service concerné',
    categorie: 'Type d’incident',
    dateHeureUtc3: 'Début de l’incident ou de l’interruption (UTC+3)',
    dureeInterruptionHeures: 'Durée d’interruption constatée (heures)',
    donneesSensibles: 'Données sensibles modifiées, altérées ou détruites (intégrité) ?',
    perimetre: 'Périmètre / équipements concernés',
    actionsImmediatees: 'Actions prises par l’équipe IT ou sécurité',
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
    contactTitre: '1. Xiriirka',
    detailsTitre: '2. Faahfaahinta dhacdada',
    impactTitre: '3. Saameynta',
    suiteTitre: '4. Caddeymaha iyo tallaabooyinka',
    responsable: 'Magaca qofka mas’uulka ah',
    fonction: 'Xilka',
    email: 'Iimeyl',
    telephone: 'Telefoon',
    dateDetectionUtc3: 'Taariikhda la ogaaday (UTC+3)',
    etatIncident: 'Xaaladda dhacdada',
    en_cours: 'Way socotaa',
    passe: 'Way dhammaatay',
    interruptionEnCours: 'Adeeggu hadda wuu go’an yahay (bilow tirinta)',
    dureeEstimeeHeures: 'Muddada guud ee la qiyaasay (saacadood)',
    aideEstimee: 'Ka tag haddii aan la aqoon.',
    donneesDivulguees: 'Xog xasaasi ah ma la shaaciyay mise ma la xaday?',
    description: 'Sharaxaadda dhacdada',
    endommagement: 'Waxyeellada nidaamka',
    perteFinanciere: 'Qiyaasta khasaaraha maaliyadeed',
    atteintePersonnes: 'Waxyeellada dadka',
    typesPreuves: 'Nooca caddeymaha (log, sawir shaashad, iwm.)',
    compteTitre: 'Tirinta 4-ta saacadood (Qod. 3)',
    serviceImpacte: 'Adeegga ama hantida ay saameysay',
    categorie: 'Nooca dhacdada',
    dateHeureUtc3: 'Taariikhda iyo saacadda bilowga (UTC+3)',
    dureeInterruptionHeures: 'Muddada hakinta (saacadood)',
    donneesSensibles: 'Xogta xasaasiga ah ma la beddelay mise ma la burburiyay?',
    perimetre: 'Baaxadda / qalabka saameeyay',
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
