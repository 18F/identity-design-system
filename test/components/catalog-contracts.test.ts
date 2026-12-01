import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as esbuild from 'esbuild';
import puppeteer from 'puppeteer';
import { AxePuppeteer } from '@axe-core/puppeteer';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

// Inject axe explicitly: @axe-core/puppeteer's own resolution derives the
// module path from a stack trace and breaks when the project path contains
// spaces.
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core'), 'utf8');

test('published examples retain their contracts inside forms, narrow viewports and open overlays', async t => {
  const server = await esbuild.context({});
  t.after(() => server.dispose());
  const { port } = await server.serve({ servedir: 'dist' });
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const go = (slug: string) => page.goto(`http://localhost:${port}/${slug}/`, { waitUntil: 'networkidle0' });

  await go('accordions');
  await page.evaluate(() => {
    const group = document.querySelector('.usa-accordion--bordered')!;
    const form = document.createElement('form');
    form.addEventListener('submit', event => { event.preventDefault(); form.dataset.submitted = 'true'; });
    group.before(form);
    form.append(group);
  });
  const accordion = '.usa-accordion--bordered button';
  for (const activation of ['click', 'Enter', 'Space'] as const) {
    const before = await page.$eval(accordion, e => e.getAttribute('aria-expanded'));
    if (activation === 'click') await page.click(accordion);
    else await page.keyboard.press(activation);
    assert.notEqual(await page.$eval(accordion, e => e.getAttribute('aria-expanded')), before);
    assert.equal(await page.$('form[data-submitted]'), null);
  }

  await go('totp-setup');
  assert.deepEqual(await page.evaluate(async () => {
    const form = document.querySelectorAll<HTMLFormElement>('form.nds-totp-setup')[1];
    const input = form.querySelector<HTMLInputElement>('[data-totp-nickname]')!;
    const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    form.addEventListener('reset', event => event.preventDefault(), { once: true });
    form.reset();
    await new Promise(resolve => setTimeout(resolve, 20));
    const canceled = button.disabled;
    form.reset();
    await new Promise(resolve => setTimeout(resolve, 20));
    return [canceled, form.checkValidity(), button.disabled];
  }), [true, true, false]);

  await page.setViewport({ width: 320, height: 390 });
  await go('account-navigation');
  const cdp = await page.createCDPSession();
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] });
  const summary = '.account-mobile-menu__summary';
  await page.focus(summary);
  await page.keyboard.press('Tab');
  await page.keyboard.down('Shift');
  await page.keyboard.press('Tab');
  await page.keyboard.up('Shift');
  assert.ok(await page.$eval(summary, el => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle === 'solid'));
  await page.$eval(summary, el => window.scrollBy(0, el.getBoundingClientRect().bottom - innerHeight + 30));
  await page.keyboard.press('Enter');
  await page.waitForSelector('.account-mobile-menu__panel[data-opens-up]');
  await page.keyboard.press('Escape');
  assert.ok(await page.$eval(summary, e => e === document.activeElement && !e.closest('details')!.open));
  await page.keyboard.press('Enter');
  await page.mouse.click(1, 1);
  assert.ok(await page.$eval(summary, e => !e.closest('details')!.open));
  await cdp.send('Emulation.setEmulatedMedia', { features: [] });

  await go('connected-services');
  await page.click('.connected-service__menu summary');
  await page.hover('.connected-service__menu[open] button');
  const result = await new AxePuppeteer(page, axeSource).include('.connected-service__menu[open]').withRules('color-contrast').analyze();
  assert.deepEqual(result.violations, []);

  await go('animated-media');
  const time = () => page.$eval('.demo-traveler', el => Number(el.getAnimations()[0].currentTime));
  const toggle = '.animated-media__toggle';
  await page.click(toggle);
  const playing = await time();
  await page.waitForFunction(t => Number(document.querySelector('.demo-traveler')!.getAnimations()[0].currentTime) > t, {}, playing);
  await page.click(toggle);
  await page.waitForFunction(() => document.querySelector('.demo-traveler')!.getAnimations()[0].playState === 'paused');
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const paused = await time();
  await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal(await time(), paused);

  // Consume the displayed snippet, without the docs preview or its scripts.
  await go('header');
  const snippet = await page.$$eval('pre', nodes =>
    nodes.map(e => e.textContent || '').find(text => text.includes('nds-site-header__links')));
  assert.ok(snippet);
  await page.setViewport({ width: 650, height: 600 });
  // Use a same-origin document with no scripts from the documentation shell.
  await page.goto(`http://localhost:${port}/assets/css/nds/styles.css`);
  await page.setContent(`<base href="http://localhost:${port}/"><link rel="stylesheet" href="/assets/css/nds/styles.css">${snippet}`);
  const overlap = () => page.evaluate(() => {
    const controls = [...document.querySelectorAll<HTMLElement>('.usa-navbar a, .usa-navbar button, .usa-nav a, .usa-nav select')]
      .filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect());
    return controls.some((r, i) => r.right > innerWidth || controls.slice(i + 1).some(s =>
      Math.min(r.right, s.right) > Math.max(r.left, s.left) && Math.min(r.bottom, s.bottom) > Math.max(r.top, s.top)));
  });
  assert.equal(await overlap(), false, 'fallback rows must not overlap');
  await page.addScriptTag({ url: `http://localhost:${port}/assets/js/main.js` });
  assert.equal(await overlap(), false, 'enhanced row must not overlap');
  // When the links no longer fit alongside the actions, the header collapses
  // to the compact drawer presentation.
  await page.setViewport({ width: 500, height: 600 });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await overlap(), false, 'compact fallback must not overlap');
  assert.ok(await page.$eval('.usa-menu-btn', el => el.checkVisibility()));
  assert.ok(await page.$eval('.nds-site-header', el => el.hasAttribute('data-header-compact')));
  await page.setViewport({ width: 1024, height: 600 });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await overlap(), false, 'desktop row must not overlap');
  assert.ok(await page.$eval('.nds-site-header__links > li > a', el => el.checkVisibility()));
  assert.ok(await page.$eval('.nds-site-header', el => !el.hasAttribute('data-header-compact')));
});
