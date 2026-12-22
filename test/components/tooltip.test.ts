import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as esbuild from 'esbuild';
import puppeteer from 'puppeteer';

test('open tooltips follow their trigger and persist until both hover and focus leave', async t => {
  const server = await esbuild.context({});
  t.after(() => server.dispose());
  const { port } = await server.serve({ servedir: 'dist' });
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  t.after(() => browser.close());

  for (const theme of ['legacy', 'nds']) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(`http://localhost:${port}/tooltip/?ui_test_bucket=${theme}`);
    const trigger = await page.$('button.usa-tooltip__trigger[data-position="left"]');
    assert.ok(trigger);
    const id = await trigger.evaluate(el => el.getAttribute('aria-describedby'));
    assert.ok(id);
    const visible = () => page.$eval(`#${id}`, el => el.getAttribute('aria-hidden') === 'false');
    const waitForFit = () => page.waitForFunction((id: string) => {
      const el = document.getElementById(id)!;
      const r = el.getBoundingClientRect();
      return el.getAttribute('aria-hidden') === 'false' && r.width > 0 && r.left >= 0 &&
        r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight &&
        document.documentElement.scrollWidth <= innerWidth;
    }, {}, id);
    await trigger.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await trigger.focus();
    await waitForFit();
    await page.setViewport({ width: 320, height: 800 });
    // Reflow of the surrounding docs can move the focused trigger offscreen.
    await trigger.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await waitForFit();
    await trigger.evaluate(el => scrollBy(0, el.getBoundingClientRect().top - 12));
    await waitForFit();
    await trigger.hover();
    await page.mouse.move(0, 0);
    assert.ok(await visible(), 'leaving with the pointer must retain keyboard activation');
    await trigger.hover();
    await page.keyboard.press('Tab');
    assert.ok(await visible(), 'tabbing away must retain pointer activation');
    await page.keyboard.press('Escape');
    assert.ok(!await visible());
    await page.mouse.move(0, 0);
    await trigger.hover();
    await waitForFit();
    await page.mouse.move(0, 0);
    assert.ok(!await visible(), 'leaving after a fresh hover closes the tooltip');
    await page.close();
  }
});

test('a tooltip started on its own trigger closes when the pointer leaves through the tooltip', async t => {
  const server = await esbuild.context({});
  t.after(() => server.dispose());
  const { port } = await server.serve({ servedir: 'dist' });
  const { outputFiles } = await esbuild.build({
    stdin: {
      contents: "import { tooltip } from './src/js/index.js'; window.tooltip = tooltip;",
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    format: 'iife',
  });
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.setViewport({ width: 800, height: 600 });
  // Use a same-origin document with no scripts from the documentation shell.
  await page.goto(`http://localhost:${port}/assets/css/nds/styles.css`);
  await page.setContent(`<base href="http://localhost:${port}/">
    <link rel="stylesheet" href="/assets/css/nds/styles.css">
    <p><button type="button" class="usa-button usa-tooltip" data-position="top" title="Help text">Info</button></p>`);
  await page.$eval('p', el => { el.style.margin = '200px'; });
  await page.addScriptTag({ content: outputFiles[0].text });
  type Tooltip = { on(root: Element): void; off(root: Element): void };
  // An application can start the behavior on one tooltip, not on a container.
  await page.evaluate(() =>
    (window as unknown as { tooltip: Tooltip }).tooltip.on(document.querySelector('.usa-tooltip')!));

  const trigger = await page.$('.usa-tooltip__trigger');
  const body = await page.$('.usa-tooltip__body');
  assert.ok(trigger && body);
  const visible = () => body.evaluate(el => el.classList.contains('is-visible'));
  const framesRequested = () => page.evaluate(() => new Promise<number>(resolve => {
    const request = window.requestAnimationFrame;
    let count = 0;
    window.requestAnimationFrame = callback => { count++; return request(callback); };
    setTimeout(() => { window.requestAnimationFrame = request; resolve(count); }, 300);
  }));

  await trigger.hover();
  await page.waitForFunction(() =>
    document.querySelector('.usa-tooltip__body')!.classList.contains('is-visible'));
  const box = await body.boundingBox();
  assert.ok(box);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  assert.ok(await visible(), 'the tooltip stays open while the pointer is on it');
  await page.mouse.move(5, 5);
  assert.ok(!await visible(), 'leaving through the tooltip closes it');
  assert.equal(await framesRequested(), 0, 'a closed tooltip stops measuring its trigger');

  await page.evaluate(() =>
    (window as unknown as { tooltip: Tooltip }).tooltip.off(document.querySelector('.usa-tooltip__trigger')!));
  await trigger.hover();
  assert.ok(!await visible(), 'a stopped tooltip no longer opens');
});
