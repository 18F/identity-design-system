import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { afterEach, beforeEach, test } from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';

beforeEach(() => GlobalRegistrator.register());
afterEach(() => GlobalRegistrator.unregister());

test('tooltip starts and stops on a Document root', () => {
  const { tooltip } = createRequire(import.meta.url)('@18f/identity-design-system');
  document.body.innerHTML = '<button class="usa-tooltip" title="Help">Info</button>';
  const types: string[] = [];
  const add = document.addEventListener.bind(document);
  document.addEventListener = (type: string, ...rest: [EventListenerOrEventListenerObject, AddEventListenerOptions?]) => {
    types.push(type);
    add(type, ...rest);
  };
  assert.doesNotThrow(() => tooltip.on(document));
  assert.ok(document.querySelector('.usa-tooltip__trigger'));
  assert.ok(types.includes('keydown'), 'Escape dismissal listens on the document');
  assert.doesNotThrow(() => tooltip.off(document));
});
