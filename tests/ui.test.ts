// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyScenario, mountApp } from '../src/ui';

describe('interface Fiche-DJ', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('fait avancer le compte à rebours et bascule au passage des 4 heures', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-31T12:00:00+03:00'));
    const root = document.body;
    mountApp(root);
    expect(root.querySelector<HTMLElement>('#compte')!.hidden).toBe(true);

    applyScenario(root, 'panne-en-cours');
    expect(root.querySelector<HTMLElement>('#compte')!.hidden).toBe(false);
    expect(root.querySelector('#chrono')!.textContent).toBe('03:00:00');
    expect(root.querySelector('#chrono-message')!.textContent).toContain('Dépassement prévu');

    const estimee = root.querySelector<HTMLInputElement>('#dureeEstimeeHeures')!;
    estimee.value = '3';
    estimee.dispatchEvent(new Event('input', { bubbles: true }));
    expect(root.querySelector('#classification')!.textContent).toContain('NON SIGNIFICATIF');

    vi.advanceTimersByTime(1000);
    expect(root.querySelector('#chrono')!.textContent).toBe('02:59:59');
    vi.setSystemTime(new Date('2026-12-31T15:00:00+03:00'));
    vi.advanceTimersByTime(1000);
    expect(root.querySelector<HTMLElement>('#compte')!.dataset.etat).toBe('depasse');
    expect(root.querySelector('#classification')!.textContent).toContain(
      'INCIDENT DE SÉCURITÉ SIGNIFICATIF',
    );
  });

  it('arrête le compte à rebours et rend la durée modifiable pour un incident passé', () => {
    const root = document.body;
    mountApp(root);
    applyScenario(root, 'panne-en-cours');
    const duree = root.querySelector<HTMLInputElement>('#dureeInterruptionHeures')!;
    expect(duree.readOnly).toBe(true);
    const etat = root.querySelector<HTMLSelectElement>('#etatIncident')!;
    etat.value = 'passe';
    etat.dispatchEvent(new Event('change', { bubbles: true }));
    expect(root.querySelector<HTMLElement>('#compte')!.hidden).toBe(true);
    expect(duree.readOnly).toBe(false);
  });

  it('charge un scénario et affiche la qualification correspondante', () => {
    mountApp(document.body);
    const bouton = document.body.querySelector<HTMLButtonElement>(
      '[data-scenario="perte-de-service-5h"]',
    );
    expect(bouton).not.toBeNull();
    bouton!.click();

    expect(
      document.body.querySelector<HTMLInputElement>('#dureeInterruptionHeures')!.value,
    ).toBe('5');
    expect(document.body.querySelector('#classification')!.textContent).toContain(
      'INCIDENT DE SÉCURITÉ SIGNIFICATIF',
    );
  });

  it('requalifie en direct lorsque la durée passe de 4 h à 5 h', () => {
    const root = document.body;
    mountApp(root);
    applyScenario(root, 'perte-de-service-3h');

    const duree = root.querySelector<HTMLInputElement>('#dureeInterruptionHeures')!;
    duree.value = '4';
    duree.dispatchEvent(new Event('input', { bubbles: true }));
    expect(root.querySelector('#classification')!.textContent).not.toContain(
      'INCIDENT DE SÉCURITÉ SIGNIFICATIF',
    );

    duree.value = '5';
    duree.dispatchEvent(new Event('input', { bubbles: true }));
    expect(root.querySelector('#classification')!.textContent).toContain(
      'INCIDENT DE SÉCURITÉ SIGNIFICATIF',
    );
  });

  it('exporte un JSON valide et une fiche imprimable échappée sans aucun appel réseau', () => {
    const root = document.body;
    mountApp(root);
    const organisation = root.querySelector<HTMLInputElement>('#organisation')!;
    organisation.value = '<script>alert(1)</script>';
    organisation.dispatchEvent(new Event('input', { bubbles: true }));

    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    let clickedHref = '';
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        clickedHref = this.href;
      });

    root.querySelector<HTMLButtonElement>('#json')!.click();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(clickedHref).toContain('data:application/json');
    const payload = JSON.parse(decodeURIComponent(clickedHref.split(',')[1]));
    expect(payload.champs.Organisme).toBe('<script>alert(1)</script>');
    expect(root.querySelector('#print-fiche')!.innerHTML).toContain(
      '&lt;script&gt;alert(1)&lt;/script&gt;',
    );

    clickSpy.mockRestore();
    fetchSpy.mockRestore();
  });

  it('bascule les libellés en somali', () => {
    const root = document.body;
    mountApp(root);
    const avant = root.querySelector('label[for="organisation"]')!.textContent;
    root.querySelector<HTMLButtonElement>('#langue-so')!.click();
    const apres = root.querySelector('label[for="organisation"]')!.textContent;
    expect(apres).not.toBe(avant);
  });

  it('imprime la fiche avec son titre et la mention « outil d’aide indépendant, non officiel »', () => {
    const root = document.body;
    mountApp(root);
    const imprimable = root.querySelector('#print-fiche')!;
    expect(imprimable.querySelector('h1')).not.toBeNull();
    expect(imprimable.textContent).toContain('Fiche de déclaration d\'incident');
    expect(imprimable.textContent).toContain('Outil d’aide indépendant, non officiel');
    expect(imprimable.textContent).toContain('PGP');
  });

  it('copie le brouillon avec un repli hors ligne et un retour visible', () => {
    const root = document.body;
    mountApp(root);
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    const execCommand = vi.fn(() => true);
    Object.defineProperty(document, 'execCommand', {
      value: execCommand,
      configurable: true,
    });

    root.querySelector<HTMLButtonElement>('#copier')!.click();
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(root.querySelector('#statut-copie')!.textContent).toContain('Brouillon copié');
  });

  it('affiche un message de secours si la copie échoue sans rejet non traité', async () => {
    const root = document.body;
    mountApp(root);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('refusé')) },
      configurable: true,
    });
    Object.defineProperty(document, 'execCommand', {
      value: vi.fn(() => false),
      configurable: true,
    });

    root.querySelector<HTMLButtonElement>('#copier')!.click();
    await Promise.resolve();
    expect(root.querySelector('#statut-copie')!.textContent).toContain(
      'Copie impossible',
    );
  });

  it('réinitialise la langue en français lors d’un nouveau montage', () => {
    const root = document.body;
    mountApp(root);
    const libelleFr = root.querySelector('label[for="organisation"]')!.textContent;
    root.querySelector<HTMLButtonElement>('#langue-so')!.click();
    expect(document.documentElement.lang).toBe('so');

    root.innerHTML = '';
    mountApp(root);
    expect(document.documentElement.lang).toBe('fr');
    expect(root.querySelector('label[for="organisation"]')!.textContent).toBe(libelleFr);
  });

  it('traduit aussi les libellés « Déclaration » et « Brouillon de courriel » en somali', () => {
    const root = document.body;
    mountApp(root);
    const titreFr = root.querySelector('#titre-formulaire')!.textContent;
    const brouillonFr = root.querySelector('label[for="brouillon"]')!.textContent;
    root.querySelector<HTMLButtonElement>('#langue-so')!.click();
    expect(root.querySelector('#titre-formulaire')!.textContent).not.toBe(titreFr);
    expect(root.querySelector('label[for="brouillon"]')!.textContent).not.toBe(
      brouillonFr,
    );
  });

  it('limite aria-live à la qualification et accepte des durées décimales comme 4 h 15', () => {
    const root = document.body;
    mountApp(root);
    expect(root.querySelector('#resultat')!.hasAttribute('aria-live')).toBe(false);
    expect(root.querySelector('#classification')!.getAttribute('aria-live')).toBe(
      'polite',
    );
    expect(
      root.querySelector<HTMLInputElement>('#dureeInterruptionHeures')!.getAttribute('step'),
    ).toBe('any');

    const duree = root.querySelector<HTMLInputElement>('#dureeInterruptionHeures')!;
    duree.value = '4.25';
    duree.dispatchEvent(new Event('input', { bubbles: true }));
    expect(root.querySelector('#classification')!.textContent).toContain(
      'INCIDENT DE SÉCURITÉ SIGNIFICATIF',
    );
  });

  it('rejette une catégorie invalide au lieu de faire échouer la lecture du formulaire', () => {
    const root = document.body;
    mountApp(root);
    const categorie = root.querySelector<HTMLSelectElement>('#categorie')!;
    Object.defineProperty(categorie, 'value', { value: 'inexistant', configurable: true });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    expect(() =>
      root.querySelector<HTMLButtonElement>('#json')!.click(),
    ).not.toThrow();
    expect(clickSpy).toHaveBeenCalledOnce();
    clickSpy.mockRestore();
  });
});
