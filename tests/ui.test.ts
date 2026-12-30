// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { applyScenario, mountApp } from '../src/ui';

describe('interface Fiche-DJ', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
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
});
