import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

test('masked corrections preserve untouched digits and disabling omits the SSN', async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setContent(`<form><div class="usa-input--ssn">
      <input name="ssn" class="usa-input__control--ssn">
      <input type="hidden" data-nds-ssn-value>
      <button type="button" data-nds-ssn-toggle>Reveal</button>
    </div></form>`);
    await page.addScriptTag({ path: 'dist/assets/js/main.js' });
    const input = '.usa-input__control--ssn';
    const submitted = () => page.evaluate(() => new FormData(document.forms[0]).get('ssn'));
    await page.type(input, '000001234');
    await page.$eval(input, (el) => (el as HTMLInputElement).setSelectionRange(7, 8));
    await page.keyboard.type('9');
    assert.equal(await submitted(), '000-00-9234');
    assert.equal(await page.$eval(input, (el) => (el as HTMLInputElement).selectionStart), 8);
    await page.keyboard.press('Delete');
    assert.equal(await submitted(), '00000934');
    await page.keyboard.type('2');
    assert.equal(await submitted(), '000-00-9234');

    await page.click('button');
    assert.equal(
      await page.$eval(input, (el) => {
        (el as HTMLInputElement).disabled = true;
        return new FormData(document.forms[0]).get('ssn');
      }),
      null,
    );
    assert.equal(await page.$eval('button', (el) => el.disabled), true);
    assert.equal(await page.$eval(input, (el) => (el as HTMLInputElement).value), '•••-••-••••');
    assert.equal(
      await page.$eval(input, (el) => {
        (el as HTMLInputElement).disabled = false;
        return new FormData(document.forms[0]).get('ssn');
      }),
      '000-00-9234',
    );
    assert.equal(await page.$eval('button', (el) => el.disabled), false);
    assert.equal(
      await page.evaluate(() => {
        const form = document.forms[0];
        form.reset();
        return new FormData(form).get('ssn');
      }),
      '',
    );
    await page.type(input, '7');
    assert.equal(await submitted(), '7');
    await page.click('button');
    await page.evaluate(() => document.forms[0].reset());
    assert.deepEqual(
      await page.$eval(input, (el) => [
        (el as HTMLInputElement).value,
        (el as HTMLInputElement).validity.valid,
        document.querySelector('button')?.getAttribute('aria-pressed'),
      ]),
      ['', true, 'false'],
    );
  } finally {
    await browser.close();
  }
});

const SSN_FIELD = `<div class="usa-input--ssn">
  <input name="ssn" class="usa-input__control--ssn">
  <input type="hidden" data-nds-ssn-value>
</div>`;

test('digits entered through an input method are stored once', async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    const cdp = await page.createCDPSession();
    const input = '.usa-input__control--ssn';
    const submitted = () => page.evaluate(() => new FormData(document.forms[0]).get('ssn'));
    // An input method shows each keystroke as composing text, then commits it.
    const compose = async (steps: string[], commit: string) => {
      for (const text of steps) {
        await cdp.send('Input.imeSetComposition', {
          text,
          selectionStart: text.length,
          selectionEnd: text.length,
        });
      }
      await cdp.send('Input.insertText', { text: commit });
    };

    for (const [typed, steps, commit, expected] of [
      ['', ['1', '12', '123'], '123', '123'],
      ['12', ['3', '34'], '34', '1234'],
      ['123456', ['7', '78', '789'], '789', '123-45-6789'],
    ] as const) {
      await page.setContent(`<form>${SSN_FIELD}</form>`);
      await page.addScriptTag({ path: 'dist/assets/js/main.js' });
      await page.focus(input);
      await page.keyboard.type(typed);
      await compose([...steps], commit);
      assert.equal(await submitted(), expected, `"${typed}" then composing "${commit}"`);
    }

    // Full-width digits, as a CJK input method in full-width mode produces.
    await page.setContent(`<form>${SSN_FIELD}</form>`);
    await page.addScriptTag({ path: 'dist/assets/js/main.js' });
    await page.focus(input);
    await page.evaluate(() => document.execCommand('insertText', false, '１２３４５６７８９'));
    assert.equal(await submitted(), '123-45-6789');
    assert.equal(await page.$eval(input, (el) => (el as HTMLInputElement).value), '•••-••-•••9');
  } finally {
    await browser.close();
  }
});

test('a field added after the behavior started is left alone until it is enhanced', async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setContent('<form></form>');
    await page.addScriptTag({ path: 'dist/assets/js/main.js' });
    await page.$eval(
      'form',
      (form, html) => {
        form.innerHTML = html;
      },
      SSN_FIELD,
    );
    const input = '.usa-input__control--ssn';
    await page.type(input, '123456789');
    // The visible field still carries the name, so it must hold what was typed.
    assert.deepEqual(
      await page.evaluate(() => {
        const control = document.querySelector<HTMLInputElement>('.usa-input__control--ssn')!;
        return [control.value, new FormData(document.forms[0]).getAll('ssn')];
      }),
      ['123456789', ['123456789']],
    );
  } finally {
    await browser.close();
  }
});

test('the icon changes when the number is shown and hidden again', async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setContent(`<form><div class="usa-input--ssn">
      <input class="usa-input__control--ssn">
      <input type="hidden" data-nds-ssn-value>
      <button type="button" data-nds-ssn-toggle>
        <svg width="20" height="20" data-nds-password-icon-show></svg>
        <svg width="20" height="20" hidden data-nds-password-icon-hide></svg>
      </button>
    </div></form>`);
    await page.addScriptTag({ path: 'dist/assets/js/main.js' });
    const visible = () =>
      page.$$eval('svg', (icons) =>
        icons
          .filter((icon) => !icon.hasAttribute('hidden'))
          .map((icon) => icon.getAttributeNames().find((name) => name.startsWith('data-'))),
      );
    assert.deepEqual(await visible(), ['data-nds-password-icon-show']);
    await page.click('button');
    assert.deepEqual(await visible(), ['data-nds-password-icon-hide']);
    await page.click('button');
    assert.deepEqual(await visible(), ['data-nds-password-icon-show']);
  } finally {
    await browser.close();
  }
});
