import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

// The behaviors add some text of their own. It is English unless the markup
// supplies it, which is how a page in another language translates it.
test('text that behaviors add can be supplied by the markup', async t => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const load = async (html: string) => {
    await page.setContent(html);
    await page.addScriptTag({ path: 'dist/assets/js/main.js' });
  };
  const text = (selector: string) => page.$eval(selector, el => el.textContent);

  await load(`<form><label for="state">Estado</label>
    <div class="usa-combo-box" data-select-only data-label-remove="Quitar"
      data-label-available="{count} disponibles." data-label-none="No hay opciones.">
      <select id="state" name="state"><option value="">Elija</option>
      <option value="CA" selected>California</option><option value="NY">Nueva York</option></select>
    </div></form>`);
  assert.equal(await text('.usa-combo-box__clear-input'), 'Quitar');
  await page.focus('#state');
  await page.keyboard.press('ArrowDown');
  assert.equal(await text('.usa-combo-box__status'), '2 disponibles.');

  await load(`<form><label for="state">Estado</label>
    <div class="usa-combo-box" data-select-only data-label-none="No hay opciones.">
      <select id="state" name="state"><option value="">Elija</option>
      <option value="CA" disabled>California</option></select>
    </div></form>`);
  await page.focus('#state');
  await page.keyboard.press('ArrowDown');
  assert.equal(await text('.usa-combo-box__status'), 'No hay opciones.');

  await load(`<form><div class="usa-phone-input" data-label-country="Código de país">
    <details class="usa-phone-input__country"><summary><span class="usa-phone-input__country-code"></span></summary>
      <label class="usa-phone-input__country-option">
        <input type="radio" class="usa-phone-input__country-radio" name="country" value="US" checked>
        Estados Unidos <span class="usa-phone-input__country-option-dial">(+1)</span></label>
    </details>
    <input class="usa-phone-input__input" type="tel" name="phone"></div></form>`);
  assert.equal(
    await page.$eval('summary', el => el.getAttribute('aria-label')),
    'Código de país: Estados Unidos (+1)',
  );

  const file = join(await mkdtemp(join(tmpdir(), 'labels-')), 'carta.txt');
  await writeFile(file, 'x');
  await load(`<form><div data-nds-file-input><div class="usa-file-input__target">
      <div class="usa-file-input__instructions">Arrastre el archivo</div>
      <input type="file" aria-label="Elija un archivo" data-label-change="Cambiar archivo"
        data-label-selected-file="Archivo seleccionado" data-label-selected="Seleccionado: {names}">
    </div><div data-file-result></div><p role="status"></p></div></form>`);
  await (await page.$('input[type=file]'))!.uploadFile(file);
  await page.waitForFunction(() => document.querySelector('.usa-file-input__preview-heading'));
  assert.deepEqual(
    [
      await text('.usa-file-input__preview-heading'),
      await text('[role=status]'),
      await page.$eval('input', el => el.getAttribute('aria-label')),
    ],
    ['Archivo seleccionado Cambiar archivo', 'Seleccionado: carta.txt', 'Cambiar archivo'],
  );

  await load(`<button type="button" data-open-modal="dialog">Abrir</button>
    <dialog id="dialog" class="modal" data-label-content="Contenido del diálogo"><div class="modal__body">
      <div class="modal__content"><p>Texto</p></div></div></dialog>`);
  await page.$eval('.modal__content', el => {
    (el as HTMLElement).style.cssText = 'max-height: 50px; overflow: auto';
    (el.firstElementChild as HTMLElement).style.height = '400px';
  });
  await page.click('[data-open-modal]');
  assert.equal(
    await page.$eval('.modal__content', el => el.getAttribute('aria-label')),
    'Contenido del diálogo',
  );

  // This page has no Clipboard API, so both copy actions report that they failed.
  await load(`<lg-clipboard-button data-nds-copy clipboard-text="abc"
      data-label-copy-error="No se pudo copiar." data-label-copied="Copiado.">
      <button type="button">Copiar</button><span data-copy-status></span></lg-clipboard-button>
    <div data-personal-key data-label-copy-error="Copie la clave a mano." data-label-print="Imprimir la clave"
      data-label-heading="Clave personal" data-download-name="clave-personal.txt">
      <p class="personal-key-display__meta">Hoy</p>
      <div class="personal-key-display__code"><code>ABCD-EFGH</code></div>
      <div class="code-actions" hidden>
        <button type="button" data-key-action="copy">Copiar</button>
        <button type="button" data-key-action="download">Descargar</button>
        <button type="button" data-key-action="print">Imprimir</button></div>
      <p role="status"></p></div>`);
  await page.click('lg-clipboard-button button');
  await page.waitForFunction(() =>
    document.querySelector('[data-copy-status]')!.textContent === 'No se pudo copiar.');
  await page.click('[data-key-action=copy]');
  await page.waitForFunction(() =>
    document.querySelector('[data-personal-key] [role=status]')!.textContent === 'Copie la clave a mano.');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async () => {} }, configurable: true,
  }));
  await page.click('lg-clipboard-button button');
  await page.waitForFunction(() =>
    document.querySelector('[data-copy-status]')!.textContent === 'Copiado.');

  assert.equal(await page.evaluate(() => new Promise<string>(resolve => {
    HTMLAnchorElement.prototype.click = function click() { resolve(this.download); };
    document.querySelector<HTMLElement>('[data-key-action=download]')!.click();
  })), 'clave-personal.txt');
  // Read the print frame as it is added: it is removed once printing ends.
  assert.deepEqual(await page.evaluate(() => new Promise<string[]>(resolve => {
    new MutationObserver(records => {
      const frame = records.flatMap(record => [...record.addedNodes])
        .find(node => node instanceof HTMLIFrameElement) as HTMLIFrameElement | undefined;
      if (frame) queueMicrotask(() => resolve([frame.title, frame.contentDocument?.title ?? '']));
    }).observe(document.body, { childList: true });
    document.querySelector<HTMLElement>('[data-key-action=print]')!.click();
  })), ['Imprimir la clave', 'Clave personal']);
});
