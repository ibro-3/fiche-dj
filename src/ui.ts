import { classifyIncident } from './classifier';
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
import { SCENARIOS } from './scenarios';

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

export function readForm(root: HTMLElement): DeclarationInput {
  const brutDuree = champ<HTMLInputElement>(root, 'dureeInterruptionHeures').value.trim();
  const categorieBrute = champ<HTMLSelectElement>(root, 'categorie').value;
  const categorie = INCIDENT_CATEGORIES.some((c) => c.id === categorieBrute)
    ? (categorieBrute as DeclarationInput['categorie'])
    : INCIDENT_CATEGORIES[0].id;
  const sensiblesBrut = champ<HTMLSelectElement>(root, 'donneesSensibles').value;
  const donneesSensibles: YesNoUnknown =
    sensiblesBrut === 'oui' || sensiblesBrut === 'non' || sensiblesBrut === 'inconnu'
      ? sensiblesBrut
      : 'inconnu';
  return {
    organisation: champ<HTMLInputElement>(root, 'organisation').value,
    isOiv: champ<HTMLInputElement>(root, 'isOiv').checked,
    serviceImpacte: champ<HTMLInputElement>(root, 'serviceImpacte').value,
    categorie,
    dateHeureUtc3: champ<HTMLInputElement>(root, 'dateHeureUtc3').value,
    dureeInterruptionHeures: brutDuree === '' ? Number.NaN : Number(brutDuree),
    donneesSensibles,
    perimetre: champ<HTMLInputElement>(root, 'perimetre').value,
    contact: champ<HTMLInputElement>(root, 'contact').value,
    actionsImmediatees: champ<HTMLTextAreaElement>(root, 'actionsImmediatees').value,
  };
}

export function renderResult(root: HTMLElement): void {
  const input = readForm(root);
  const classification = classifyIncident(input);
  const fiche = buildFiche(input, classification);
  const brouillon = buildMailDraft(fiche);

  const qualification = classification.aVerifier
    ? 'À VÉRIFIER AVANT DÉCLARATION'
    : classification.significant
      ? 'INCIDENT DE SÉCURITÉ SIGNIFICATIF'
      : 'INCIDENT NON SIGNIFICATIF AU SENS DE L’ART. 3';

  champ(root, 'classification').textContent = qualification;
  champ(root, 'regles').innerHTML = listeHtml(classification.regles);
  champ(root, 'preuves').innerHTML = listeHtml(fiche.elementsDePreuve);

  champ(root, 'print-fiche').innerHTML = renderPrintableBody(fiche);
  champ<HTMLTextAreaElement>(root, 'brouillon').value = brouillon.body;
  champ(root, 'destinataire').textContent = `${brouillon.to} — ${brouillon.subject}`;
}

export function applyScenario(root: HTMLElement, scenarioId: string): void {
  const scenario = SCENARIOS.find((s) => s.id === scenarioId);
  if (!scenario) return;
  const i = scenario.input;
  champ<HTMLInputElement>(root, 'organisation').value = i.organisation;
  champ<HTMLInputElement>(root, 'isOiv').checked = i.isOiv;
  champ<HTMLInputElement>(root, 'serviceImpacte').value = i.serviceImpacte;
  champ<HTMLSelectElement>(root, 'categorie').value = i.categorie;
  champ<HTMLInputElement>(root, 'dateHeureUtc3').value = i.dateHeureUtc3;
  champ<HTMLInputElement>(root, 'dureeInterruptionHeures').value = String(
    i.dureeInterruptionHeures,
  );
  champ<HTMLSelectElement>(root, 'donneesSensibles').value = i.donneesSensibles;
  champ<HTMLInputElement>(root, 'perimetre').value = i.perimetre;
  champ<HTMLInputElement>(root, 'contact').value = i.contact;
  champ<HTMLTextAreaElement>(root, 'actionsImmediatees').value = i.actionsImmediatees;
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

export function mountApp(root: HTMLElement): void {
  const fr = (cle: string): string => label(cle, 'fr');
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
        <div class="grille">
          <div class="champ">
            <label for="organisation" data-i18n="organisation">${escapeHtml(fr('organisation'))}</label>
            <input id="organisation" name="organisation" type="text" autocomplete="organization" />
          </div>
          <div class="champ champ-check">
            <input id="isOiv" name="isOiv" type="checkbox" />
            <label for="isOiv" data-i18n="isOiv">${escapeHtml(fr('isOiv'))}</label>
          </div>
          <div class="champ">
            <label for="serviceImpacte" data-i18n="serviceImpacte">${escapeHtml(fr('serviceImpacte'))}</label>
            <input id="serviceImpacte" name="serviceImpacte" type="text" />
          </div>
          <div class="champ">
            <label for="categorie" data-i18n="categorie">${escapeHtml(fr('categorie'))}</label>
            <select id="categorie" name="categorie">
              ${INCIDENT_CATEGORIES.map(
                (c) =>
                  `<option value="${c.id}" data-cat="${c.id}">${escapeHtml(c.fr)}</option>`,
              ).join('')}
            </select>
          </div>
          <div class="champ">
            <label for="dateHeureUtc3" data-i18n="dateHeureUtc3">${escapeHtml(fr('dateHeureUtc3'))}</label>
            <input id="dateHeureUtc3" name="dateHeureUtc3" type="datetime-local" />
          </div>
          <div class="champ">
            <label for="dureeInterruptionHeures" data-i18n="dureeInterruptionHeures">${escapeHtml(fr('dureeInterruptionHeures'))}</label>
            <input id="dureeInterruptionHeures" name="dureeInterruptionHeures" type="number" min="0" step="any" inputmode="decimal" />
          </div>
          <div class="champ">
            <label for="donneesSensibles" data-i18n="donneesSensibles">${escapeHtml(fr('donneesSensibles'))}</label>
            <select id="donneesSensibles" name="donneesSensibles">
              <option value="non" data-yn="non">${escapeHtml(fr('non'))}</option>
              <option value="oui" data-yn="oui">${escapeHtml(fr('oui'))}</option>
              <option value="inconnu" data-yn="inconnu">${escapeHtml(fr('inconnu'))}</option>
            </select>
          </div>
          <div class="champ">
            <label for="perimetre" data-i18n="perimetre">${escapeHtml(fr('perimetre'))}</label>
            <input id="perimetre" name="perimetre" type="text" />
          </div>
          <div class="champ">
            <label for="contact" data-i18n="contact">${escapeHtml(fr('contact'))}</label>
            <input id="contact" name="contact" type="text" />
          </div>
          <div class="champ champ-plein">
            <label for="actionsImmediatees" data-i18n="actionsImmediatees">${escapeHtml(fr('actionsImmediatees'))}</label>
            <textarea id="actionsImmediatees" name="actionsImmediatees" rows="2"></textarea>
          </div>
        </div>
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
  root.querySelector('#imprimer')!.addEventListener('click', () => window.print());
  root.querySelector('#json')!.addEventListener('click', () => {
    const json = buildJsonExport(buildFiche(readForm(root), classifyIncident(readForm(root))));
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
}
