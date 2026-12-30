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
});
