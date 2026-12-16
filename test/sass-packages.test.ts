import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
// sass-embedded comes from @18f/identity-build-sass, which compiles the package.
// eslint-disable-next-line import/no-extraneous-dependencies
import { compileString } from 'sass-embedded';

describe('published Sass packages', () => {
  for (const loadPath of ['packages-uswds', 'packages', 'packages-nds']) {
    it(`compiles \`@use 'uswds'\` against ${loadPath}/`, () => {
      const { css } = compileString("@use 'uswds';", {
        loadPaths: [loadPath],
        quietDeps: true,
        silenceDeprecations: ['if-function'],
      });
      assert.ok(css.length > 0);
    });
  }
});
