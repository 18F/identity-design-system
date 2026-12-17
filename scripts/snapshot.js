#!/usr/bin/env node

import { promisify } from 'node:util';
import { exec as _exec } from 'node:child_process';
import { dirname, relative, join, extname, basename } from 'node:path';
import { glob, mkdir, writeFile } from 'node:fs/promises';
import esbuild from 'esbuild';
import puppeteer from 'puppeteer';

const exec = promisify(_exec);

const pages = await Array.fromAsync(glob('dist/*/index.html'));
const paths = pages.map((page) => dirname(relative('dist', page)));
const branch =
  process.env.CI_COMMIT_REF_SLUG ??
  (await exec('git branch --show-current')).stdout.trim().replace(/\W/g, '-');

// A screenshot normally takes a fraction of a second, but capturing several
// pages at once sometimes leaves one (often the tallest) failed or stalled,
// and a stall can hang the whole browser. Give each attempt a short limit and
// retry in a browser of its own; fail the run only if the page still has no
// screenshot at the page limit.
const attemptTimeout = 3_000;
const pageTimeout = 120_000;
const launchOptions = {
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
  protocolTimeout: 120_000,
  defaultViewport: {
    width: 1024,
    height: 768,
  },
};

// Runs in the page. A screenshot taken mid-motion differs from run to run, so
// bring the page to rest first: finish animations and transitions that end,
// and return ones that repeat forever to their starting state. This is what
// Playwright does for its screenshots. Finishing one transition can start
// another, so repeat until two frames in a row have nothing in motion. Pages
// settle in about 0.1 seconds; stop after 1 second, well inside the attempt
// limit, and report whether the page came to rest.
async function settle() {
  const deadline = performance.now() + 1_000;
  await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 1_000))]);
  for (let still = 0; still < 2; ) {
    if (performance.now() > deadline) return false;
    const moving = document.getAnimations().filter(({ playState }) => playState !== 'finished');
    for (const animation of moving) {
      if (animation.effect?.getComputedTiming().endTime === Infinity) animation.cancel();
      else animation.finish();
    }
    still = moving.length ? 0 : still + 1;
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
      setTimeout(resolve, 50);
    });
  }
  return true;
}

/**
 * @param {import('puppeteer').Browser} browser
 * @param {string} url
 */
async function capture(browser, url) {
  // A context of its own has no history, so links to pages captured earlier
  // are not drawn as visited. A retry in a new browser then matches a first
  // attempt.
  const context = await browser.createBrowserContext();
  try {
    const page = await context.newPage();
    await page.goto(url);
    if (!(await page.evaluate(settle)))
      process.stdout.write(`Still in motion after 1s, capturing anyway: ${url}\n`);
    return await page.screenshot({ fullPage: true, optimizeForSpeed: true });
  } finally {
    // Not awaited: closing a stalled tab can itself wait on the browser.
    context.close().catch(() => {});
  }
}

/** @type {Set<Promise<import('puppeteer').Browser>>} */
const retryBrowsers = new Set();

/**
 * @param {import('puppeteer').Browser} sharedBrowser
 * @param {string} url
 */
async function getScreenshot(sharedBrowser, url) {
  const deadline = Date.now() + pageTimeout;
  for (let attempt = 1; ; attempt++) {
    /** @type {NodeJS.Timeout | undefined} */
    let timer;
    /** @type {Promise<never>} */
    const stalled = new Promise((_resolve, reject) => {
      timer = setTimeout(
        () => reject(new Error(`stalled for ${attemptTimeout / 1000}s`)),
        attemptTimeout,
      );
    });
    const ownBrowser = attempt > 1 ? puppeteer.launch(launchOptions) : undefined;
    if (ownBrowser) retryBrowsers.add(ownBrowser);
    const screenshot = ownBrowser
      ? ownBrowser.then((browser) => capture(browser, url))
      : capture(sharedBrowser, url);
    // An abandoned attempt rejects once its tab or browser closes.
    screenshot.catch(() => {});
    try {
      return await Promise.race([screenshot, stalled]);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      if (Date.now() + attemptTimeout > deadline)
        throw new Error(`No screenshot of ${url} after ${attempt} attempts: ${reason}`);
      process.stdout.write(`Retrying ${url} (attempt ${attempt}: ${reason})...\n`);
    } finally {
      clearTimeout(timer);
      ownBrowser
        ?.then((browser) => browser.close())
        .then(() => retryBrowsers.delete(ownBrowser))
        .catch(() => {});
    }
  }
}

const esbuildContext = await esbuild.context({});
const { port } = await esbuildContext.serve({ servedir: 'dist' });
const browser = await puppeteer.launch(launchOptions);
const localURL = `http://localhost:${port}/`;
const outputDirectory = join('tmp/screenshot/branches', branch);

await mkdir(outputDirectory, { recursive: true });

// Cap concurrency so Chrome isn't rendering every doc page at once, which
// can exhaust /dev/shm or CPU/memory in CI and cause screenshot timeouts.
const concurrency = 5;
try {
  for (let i = 0; i < paths.length; i += concurrency) {
    await Promise.all(
      paths.slice(i, i + concurrency).map(async (path) => {
        const screenshot = await getScreenshot(browser, localURL + path);
        const filename = join(outputDirectory, `${basename(path, extname(path))}.png`);
        process.stdout.write(`Writing ${filename}...\n`);
        await writeFile(filename, screenshot);
      }),
    );
  }
} finally {
  // A retry browser that is still starting or closing would outlive this
  // script, so end those before exiting.
  await Promise.allSettled(
    [...retryBrowsers].map(async (launching) => (await launching).process()?.kill('SIGKILL')),
  );
  await Promise.all([browser.close(), esbuildContext.dispose()]);
}
