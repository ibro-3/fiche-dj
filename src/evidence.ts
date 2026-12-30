import type { DeclarationInput, IncidentCategory } from './model';

const BASE_ITEMS = [
  'Ne pas effacer les messages ni les journaux',
  'Captures d’écran horodatées',
  'Noter le nom du compte, le numéro ou le domaine concerné',
  'Inventaire des équipements et comptes affectés',
  'Conserver une copie hors ligne des sauvegardes',
];

const CATEGORY_ITEMS: Record<IncidentCategory, string[]> = {
  malware: ['Conserver l’échantillon suspect et le rapport antivirus'],
  phishing: ['Enregistrer le SMS ou l’en-tête du courriel complet'],
  dos_ddos: ['Conserver les journaux de trafic et les heures de pic'],
  acces_non_autorise: ['Conserver les journaux d’authentification et la liste des comptes'],
  perte_de_service: ['Relevé de disponibilité et heure de rétablissement'],
  divulgation_information: ['Lister les catégories de données et les destinataires identifiés'],
  ransomware: ['Conserver un échantillon chiffré et la note de restauration'],
};

export function buildEvidenceChecklist(input: DeclarationInput): string[] {
  return [...BASE_ITEMS, ...(CATEGORY_ITEMS[input.categorie] ?? [])];
}
