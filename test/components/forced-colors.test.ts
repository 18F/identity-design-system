import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as esbuild from 'esbuild';
import puppeteer from 'puppeteer';

// Forced colors (Windows High Contrast) replaces author backgrounds and
// removes box shadows, so anything drawn only with those disappears.
test('alerts and the one-time code input stay readable in forced colors', async t => {
  const server = await esbuild.context({});
  t.after(() => server.dispose());
  const { port } = await server.serve({ servedir: 'dist' });
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const cdp = await page.createCDPSession();
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] });

  await page.goto(`http://localhost:${port}/alerts/`);
  for (const variant of ['info', 'warning', 'success', 'error']) {
    const [edge, mark, text] = await page.$eval(`.usa-alert--${variant}`, el => {
      const probe = document.createElement('span');
      probe.style.color = 'CanvasText';
      el.append(probe);
      const ink = getComputedStyle(probe).color;
      probe.remove();
      const card = getComputedStyle(el);
      return [
        `${card.outlineStyle} ${card.outlineColor === ink}`,
        getComputedStyle(el.querySelector('.usa-alert__body')!, '::before').backgroundColor === ink,
        ink,
      ];
    });
    assert.equal(edge, 'solid true', `${variant}: the card has an edge in the text color (${text})`);
    assert.ok(mark, `${variant}: the status mark is drawn in the text color`);
  }

  await page.goto(`http://localhost:${port}/input-otp/`);
  await page.focus('#otp-demo');
  // The slots show the value; the real field over them must stay invisible.
  assert.deepEqual(
    await page.$eval('#otp-demo', el => {
      const style = getComputedStyle(el);
      return [style.color, style.webkitTextFillColor];
    }),
    ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)'],
  );
});
