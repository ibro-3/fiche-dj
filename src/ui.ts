import { classifyIncident } from './classifier';
import {
  compteARebours,
  dureeValide,
  formaterChrono,
  formaterHeures,
  heuresEcoulees,
  SEUIL_HEURES,
} from './duree';
import {
  buildFiche,
  buildJsonExport,
  buildMailDraft,
  renderPrintableBody,
} from './fiche';
import {
  DJ_CERT_CHANNEL,
  INCIDENT_CATEGORIES,
  UI_LABELS,
  type DeclarationInput,
  type YesNoUnknown,
} from './model';
import { SCENARIOS, donneesScenario } from './scenarios';

type Langue = 'fr' | 'so';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function champ<T extends HTMLElement>(root: HTMLElement, id: string): T {
  const element = root.querySelector<T>(`#${id}`);
  if (!element) throw new Error(`Élément introuvable : #${id}`);
  return element;
}

function listeHtml(items: string[]): string {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
}

function label(key: string, langue: Langue): string {
  return UI_LABELS[langue][key] ?? key;
}

function valeur(root: HTMLElement, id: string): string {
  return champ<HTMLInputElement>(root, id).value;
}

function nombre(root: HTMLElement, id: string): number {
  const brut = valeur(root, id).trim();
  return brut === '' ? Number.NaN : Number(brut);
}

function ouiNonInconnu(root: HTMLElement, id: string): YesNoUnknown {
  const brut = valeur(root, id);
  return brut === 'oui' || brut === 'non' ? brut : 'inconnu';
}

/** Le chronomètre ne tourne que si le service est encore coupé. */
function interruptionEnCours(root: HTMLElement): boolean {
  return (
    valeur(root, 'etatIncident') === 'en_cours' &&
    champ<HTMLInputElement>(root, 'interruptionEnCours').checked
  );
}

export function readForm(root: HTMLElement, maintenant = Date.now()): DeclarationInput {
  const categorieBrute = valeur(root, 'categorie');
  const categorie = INCIDENT_CATEGORIES.some((c) => c.id === categorieBrute)
    ? (categorieBrute as DeclarationInput['categorie'])
    : INCIDENT_CATEGORIES[0].id;
  const dateHeureUtc3 = valeur(root, 'dateHeureUtc3');
  return {
    organisation: valeur(root, 'organisation'),
    responsable: valeur(root, 'responsable'),
    fonction: valeur(root, 'fonction'),
    email: valeur(root, 'email'),
    telephone: valeur(root, 'telephone'),
    dateDetectionUtc3: valeur(root, 'dateDetectionUtc3'),
    etatIncident: valeur(root, 'etatIncident') === 'en_cours' ? 'en_cours' : 'passe',
    isOiv: champ<HTMLInputElement>(root, 'isOiv').checked,
    serviceImpacte: valeur(root, 'serviceImpacte'),
    categorie,
    dateHeureUtc3,
    dureeInterruptionHeures: interruptionEnCours(root)
      ? heuresEcoulees(dateHeureUtc3, maintenant)
      : nombre(root, 'dureeInterruptionHeures'),
    dureeEstimeeHeures: nombre(root, 'dureeEstimeeHeures'),
    donneesSensibles: ouiNonInconnu(root, 'donneesSensibles'),
    donneesDivulguees: ouiNonInconnu(root, 'donneesDivulguees'),
    perimetre: valeur(root, 'perimetre'),
    description: valeur(root, 'description'),
    endommagement: valeur(root, 'endommagement'),
    perteFinanciere: valeur(root, 'perteFinanciere'),
    atteintePersonnes: valeur(root, 'atteintePersonnes'),
    typesPreuves: valeur(root, 'typesPreuves'),
    actionsImmediatees: valeur(root, 'actionsImmediatees'),
  };
}

function messageCompte(etat: string, input: DeclarationInput): string {
  if (etat === 'indisponible') {
    return 'Indiquez un début d’interruption valide et non futur pour lancer le compte à rebours.';
  }
  if (!input.isOiv) {
    return 'Organisme non-OIV : repère opérationnel seulement, le seuil légal de l’Art. 3 ne s’applique pas.';
  }
  if (etat === 'depasse') {
    return 'Seuil de 4 heures dépassé : notifier sans délai (Art. 13, Loi n° 195/AN/25).';
  }
  if (dureeValide(input.dureeEstimeeHeures) && input.dureeEstimeeHeures > SEUIL_HEURES) {
    return `Dépassement prévu (durée estimée : ${formaterHeures(input.dureeEstimeeHeures)}) : notifier sans délai, sans attendre la fin du décompte.`;
  }
  return etat === 'alerte'
    ? 'Moins d’une heure avant le seuil : préparez la déclaration et réévaluez la durée estimée.'
    : 'Seuil non atteint : si un dépassement devient probable, l’incident est déjà significatif.';
}

export function renderCompteARebours(root: HTMLElement, maintenant = Date.now()): void {
  const bloc = champ(root, 'compte');
  const actif = interruptionEnCours(root);
  bloc.hidden = !actif;
  if (!actif) return;
  const compte = compteARebours(valeur(root, 'dateHeureUtc3'), maintenant);
  bloc.dataset.etat = compte.etat;
  champ(root, 'chrono').textContent =
    compte.etat === 'indisponible'
      ? '--:--:--'
      : `${compte.etat === 'depasse' ? '+' : ''}${formaterChrono(compte.restantMs)}`;
  champ(root, 'chrono-message').textContent = messageCompte(
    compte.etat,
    readForm(root, maintenant),
  );
}

/** Met à jour le texte seulement s'il change, pour ne pas répéter l'annonce aria-live. */
function ecrire(element: HTMLElement, texte: string): void {
  if (element.textContent !== texte) element.textContent = texte;
}

export function renderResult(root: HTMLElement, maintenant = Date.now()): void {
  const chronoActif = interruptionEnCours(root);
  const champDuree = champ<HTMLInputElement>(root, 'dureeInterruptionHeures');
  const input = readForm(root, maintenant);
  champ<HTMLInputElement>(root, 'interruptionEnCours').disabled =
    input.etatIncident !== 'en_cours';
  champ<HTMLInputElement>(root, 'dureeEstimeeHeures').disabled =
    input.etatIncident !== 'en_cours';
  champDuree.readOnly = chronoActif;
  if (chronoActif) {
    champDuree.value = dureeValide(input.dureeInterruptionHeures)
      ? String(Math.floor(input.dureeInterruptionHeures * 100) / 100)
      : '';
  }
  renderCompteARebours(root, maintenant);
  const classification = classifyIncident(input);
  const fiche = buildFiche(input, classification);
  const brouillon = buildMailDraft(fiche);

  const qualification = classification.significant
    ? 'INCIDENT DE SÉCURITÉ SIGNIFICATIF — NOTIFIER SANS DÉLAI'
    : classification.aVerifier
      ? 'QUALIFICATION À VÉRIFIER — CONTACTER DJ-CERT SANS ATTENDRE'
      : 'INCIDENT NON SIGNIFICATIF AU SENS DE L’ART. 3';

  const blocQualification = champ(root, 'classification');
  blocQualification.dataset.etat = classification.significant
    ? 'significatif'
    : classification.aVerifier
      ? 'a_verifier'
      : 'non_significatif';
  ecrire(blocQualification, qualification);
  champ(root, 'regles').innerHTML = listeHtml(classification.regles);
  champ(root, 'preuves').innerHTML = listeHtml(fiche.elementsDePreuve);

  champ(root, 'print-fiche').innerHTML = renderPrintableBody(fiche);
  champ<HTMLTextAreaElement>(root, 'brouillon').value = brouillon.body;
  champ(root, 'destinataire').textContent = `${brouillon.to} — ${brouillon.subject}`;
}

export function applyScenario(root: HTMLElement, scenarioId: string): void {
  const scenario = SCENARIOS.find((s) => s.id === scenarioId);
  if (!scenario) return;
  const i = donneesScenario(scenario, Date.now());
  const enDirect = scenario.debutIlYAHeures !== undefined;
  for (const [id, contenu] of Object.entries(i)) {
    if (id === 'isOiv') continue;
    champ<HTMLInputElement>(root, id).value = Number.isNaN(contenu) ? '' : String(contenu);
  }
  champ<HTMLInputElement>(root, 'isOiv').checked = i.isOiv;
  champ<HTMLInputElement>(root, 'interruptionEnCours').checked = enDirect;
  renderResult(root);
}

function appliquerLangue(root: HTMLElement, langue: Langue): void {
  document.documentElement.lang = langue;
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((element) => {
    const cle = element.dataset.i18n;
    if (cle) element.textContent = label(cle, langue);
  });
  root.querySelectorAll<HTMLOptionElement>('option[data-cat]').forEach((option) => {
    const categorie = INCIDENT_CATEGORIES.find((c) => c.id === option.dataset.cat);
    if (categorie) option.textContent = categorie[langue];
  });
  root.querySelectorAll<HTMLOptionElement>('option[data-yn]').forEach((option) => {
    option.textContent = label(option.dataset.yn ?? '', langue);
  });
  renderResult(root);
}

let minuterie: ReturnType<typeof setInterval> | undefined;

export function mountApp(root: HTMLElement): void {
  const fr = (cle: string): string => label(cle, 'fr');
  const texte = (cle: string): string => `data-i18n="${cle}">${escapeHtml(fr(cle))}`;
  const saisie = (id: string, attributs = 'type="text"', aide = ''): string => `
          <div class="champ">
            <label for="${id}" ${texte(id)}</label>
            <input id="${id}" name="${id}" ${attributs} />${aide ? `<small ${texte(aide)}</small>` : ''}
          </div>`;
  const zone = (id: string): string => `
          <div class="champ champ-plein">
            <label for="${id}" ${texte(id)}</label>
            <textarea id="${id}" name="${id}" rows="2"></textarea>
          </div>`;
  const choix = (id: string, options: string[]): string => `
          <div class="champ">
            <label for="${id}" ${texte(id)}</label>
            <select id="${id}" name="${id}">${options
              .map((o) => `<option value="${o}" data-yn="${o}">${escapeHtml(fr(o))}</option>`)
              .join('')}</select>
          </div>`;
  const coche = (id: string): string => `
          <div class="champ champ-check">
            <input id="${id}" name="${id}" type="checkbox" />
            <label for="${id}" ${texte(id)}</label>
          </div>`;
  document.documentElement.lang = 'fr';
  root.innerHTML = `
    <div class="wrap">
      <header class="entete">
        <div>
          <h1 data-i18n="titre">${escapeHtml(fr('titre'))}</h1>
          <p class="sous-titre" data-i18n="sousTitre">${escapeHtml(fr('sousTitre'))}</p>
        </div>
        <div class="langue" role="group" aria-label="Langue / Luqadda">
          <button type="button" id="langue-fr" class="bouton-second">FR</button>
          <button type="button" id="langue-so" class="bouton-second">SO</button>
        </div>
      </header>

      <section id="scenarios" class="panneau" aria-labelledby="titre-scenarios">
        <h2 id="titre-scenarios" data-i18n="scenarios">${escapeHtml(fr('scenarios'))}</h2>
        <div class="boutons">
          ${SCENARIOS.map(
            (s) =>
              `<button type="button" class="bouton-second" data-scenario="${escapeHtml(s.id)}">${escapeHtml(s.titre)}</button>`,
          ).join('')}
        </div>
      </section>

      <section id="formulaire" class="panneau" aria-labelledby="titre-formulaire">
        <h2 id="titre-formulaire" data-i18n="declaration">${escapeHtml(fr('declaration'))}</h2>
        <h3 ${texte('contactTitre')}</h3>
        <div class="grille">
          ${saisie('organisation', 'type="text" autocomplete="organization"')}
          ${saisie('responsable')}
          ${saisie('fonction')}
          ${saisie('email', 'type="email"')}
          ${saisie('telephone', 'type="tel"')}
          ${coche('isOiv')}
        </div>
        <h3 ${texte('detailsTitre')}</h3>
        <div class="grille">
          ${saisie('dateDetectionUtc3', 'type="datetime-local"')}
          <div class="champ">
            <label for="categorie" ${texte('categorie')}</label>
            <select id="categorie" name="categorie">
              ${INCIDENT_CATEGORIES.map(
                (c) =>
                  `<option value="${c.id}" data-cat="${c.id}">${escapeHtml(c.fr)}</option>`,
              ).join('')}
            </select>
          </div>
          ${choix('etatIncident', ['en_cours', 'passe'])}
          ${saisie('serviceImpacte')}
          ${saisie('perimetre')}
          ${zone('description')}
        </div>
        <h3 ${texte('impactTitre')}</h3>
        <div class="grille">
          ${saisie('dateHeureUtc3', 'type="datetime-local"')}
          ${saisie('dureeInterruptionHeures', 'type="number" min="0" step="any" inputmode="decimal"')}
          ${saisie('dureeEstimeeHeures', 'type="number" min="0" step="any" inputmode="decimal"', 'aideEstimee')}
          ${coche('interruptionEnCours')}
          ${choix('donneesSensibles', ['non', 'oui', 'inconnu'])}
          ${choix('donneesDivulguees', ['non', 'oui', 'inconnu'])}
          ${saisie('endommagement')}
          ${saisie('perteFinanciere')}
          ${saisie('atteintePersonnes')}
        </div>
        <h3 ${texte('suiteTitre')}</h3>
        <div class="grille">
          ${zone('typesPreuves')}
          ${zone('actionsImmediatees')}
        </div>
      </section>

      <section id="compte" class="panneau compte" aria-labelledby="titre-compte" hidden>
        <h2 id="titre-compte" ${texte('compteTitre')}</h2>
        <p id="chrono" class="chrono" role="timer"></p>
        <p id="chrono-message" class="chrono-message"></p>
      </section>

      <section id="resultat" class="panneau resultat">
        <h2 data-i18n="classification">${escapeHtml(fr('classification'))}</h2>
        <p id="classification" class="qualification" aria-live="polite"></p>
        <h3 data-i18n="regles">${escapeHtml(fr('regles'))}</h3>
        <ul id="regles"></ul>
        <h3 data-i18n="preuves">${escapeHtml(fr('preuves'))}</h3>
        <ul id="preuves"></ul>
      </section>

      <section id="actions" class="panneau">
        <div class="boutons">
          <button type="button" id="imprimer" class="bouton-principal" data-i18n="imprimer">${escapeHtml(fr('imprimer'))}</button>
          <button type="button" id="json" class="bouton-second" data-i18n="json">${escapeHtml(fr('json'))}</button>
          <button type="button" id="courriel" class="bouton-second" data-i18n="courriel">${escapeHtml(fr('courriel'))}</button>
          <button type="button" id="copier" class="bouton-second" data-i18n="copier">${escapeHtml(fr('copier'))}</button>
        </div>
        <div id="bloc-courriel" hidden>
          <p id="destinataire" class="destinataire"></p>
          <label for="brouillon" data-i18n="brouillon">${escapeHtml(fr('brouillon'))}</label>
          <textarea id="brouillon" rows="10" readonly></textarea>
        </div>
        <p id="statut-copie" class="statut" role="status" aria-live="polite"></p>
        <p class="avertissement" data-i18n="avertissement">${escapeHtml(fr('avertissement'))}</p>
        <p class="avertissement">DJ-CERT : ${escapeHtml(DJ_CERT_CHANNEL.email)} · ${escapeHtml(DJ_CERT_CHANNEL.phone)}</p>
      </section>

      <section id="print-fiche" aria-label="Fiche prête à imprimer"></section>
    </div>
  `;

  root.querySelectorAll<HTMLButtonElement>('[data-scenario]').forEach((bouton) => {
    bouton.addEventListener('click', () => applyScenario(root, bouton.dataset.scenario ?? ''));
  });
  root.querySelector('#formulaire')!.addEventListener('input', () => renderResult(root));
  root.querySelector('#formulaire')!.addEventListener('change', () => renderResult(root));
  root.querySelector('#langue-fr')!.addEventListener('click', () => appliquerLangue(root, 'fr'));
  root.querySelector('#langue-so')!.addEventListener('click', () => appliquerLangue(root, 'so'));
  root.querySelector('#imprimer')!.addEventListener('click', () => {
    renderResult(root);
    window.print();
  });
  root.querySelector('#json')!.addEventListener('click', () => {
    const input = readForm(root);
    const json = buildJsonExport(buildFiche(input, classifyIncident(input)));
    const lien = document.createElement('a');
    lien.href = `data:application/json;charset=utf-8,${encodeURIComponent(json)}`;
    lien.download = 'fiche-dj.json';
    lien.click();
  });
  root.querySelector('#courriel')!.addEventListener('click', () => {
    const bloc = champ(root, 'bloc-courriel');
    bloc.hidden = !bloc.hidden;
    renderResult(root);
  });
  root.querySelector('#copier')!.addEventListener('click', async () => {
    const zone = champ<HTMLTextAreaElement>(root, 'brouillon');
    const statut = champ(root, 'statut-copie');
    let copie = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(zone.value);
        copie = true;
      } else {
        zone.focus();
        zone.select();
        copie = typeof document.execCommand === 'function' && document.execCommand('copy');
      }
    } catch {
      copie = false;
    }
    statut.textContent = copie
      ? 'Brouillon copié.'
      : 'Copie impossible : sélectionnez le texte du brouillon et copiez-le manuellement.';
  });

  applyScenario(root, SCENARIOS[0].id);

  clearInterval(minuterie);
  minuterie = setInterval(() => {
    if (!interruptionEnCours(root)) return;
    const maintenant = Date.now();
    renderCompteARebours(root, maintenant);
    // Requalifie au passage du seuil et à chaque minute, pas à chaque seconde.
    const { ecouleHeures, etat } = compteARebours(valeur(root, 'dateHeureUtc3'), maintenant);
    const repere = `${etat}-${Math.floor(ecouleHeures * 60)}`;
    if (repere !== root.dataset.repere) {
      root.dataset.repere = repere;
      renderResult(root, maintenant);
    }
  }, 1000);
}
