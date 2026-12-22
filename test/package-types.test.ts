import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path: string) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

describe('package types', () => {
  it('ships the same declarations for import and require', async () => {
    assert.equal(await read('index.d.cts'), await read('index.d.ts'));
  });

  it('declares types for each condition of the package entry', async () => {
    const { exports, files } = JSON.parse(await read('package.json'));
    assert.deepEqual(exports['.'], {
      import: { types: './index.d.ts', default: './build/esm/index.js' },
      require: { types: './index.d.cts', default: './build/cjs/index.js' },
    });
    assert.ok(files.includes('index.d.ts'));
    assert.ok(files.includes('index.d.cts'));
  });
});
