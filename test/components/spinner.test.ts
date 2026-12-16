import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as esbuild from 'esbuild';
import puppeteer from 'puppeteer';

// Snapshots are taken with motion at rest, so they cannot tell whether the
// spinner turns. Check the animation itself here.
test('the spinner turns once a second, forever, and holds still for reduced motion', async t => {
  const server = await esbuild.context({});
  t.after(() => server.dispose());
  const { port } = await server.serve({ servedir: 'dist' });
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(`http://localhost:${port}/spinner/?ui_test_bucket=nds`);
  const animations = () => page.$eval('.nds-spinner:not([hidden])', el =>
    el.getAnimations().map(animation => {
      const { duration, iterations } = animation.effect!.getComputedTiming();
      const turn = (animation.effect as KeyframeEffect).getKeyframes().at(-1)?.transform;
      return { state: animation.playState, duration, forever: iterations === Infinity, turn };
    }));

  assert.deepEqual(await animations(), [
    { state: 'running', duration: 1000, forever: true, turn: 'rotate(360deg)' },
  ]);

  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  assert.deepEqual(await animations(), []);
});
