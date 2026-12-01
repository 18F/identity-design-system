import { glob, readFile } from 'node:fs/promises';

/** @type {Record<string, Set<string>>} */
const scales = {};
for (const [fn, partial] of [['space', 'spacing'], ['radius', 'radius']]) {
  const source = await readFile(`src/scss/tokens/nds/_${partial}.scss`, 'utf8');
  scales[fn] = new Set(['0', ...Array.from(source.matchAll(/^\s+(\d+):/gm), m => m[1])]);
}
// Existing artwork dimensions, overlay minimum width, and functional threshold.
// Exceptions are scoped to their owner, not made available as spacing tokens.
/** @type {Record<string, string[]>} */
const exceptions = {
  '_agency-seal.scss': ['100', '180'],
  '_popover-menu.scss': ['160'],
  'layout/_connected-services.scss': ['240'],
  '_header.scss': ['14'],
};
const root = 'src/scss/nds/components/';
for await (const file of glob(`${root}**/*.scss`)) {
  const text = await readFile(file, 'utf8');
  for (const [, fn, n] of text.matchAll(/nds\.(space|radius)\(\s*(-?[\d.]+(?:[a-z%]+)?)\s*\)/g)) {
    if (scales[fn].has(n) || (fn === 'space' && exceptions[file.slice(root.length)]?.includes(n))) continue;
    throw new Error(`${file}: ${fn}(${n}) is not on the ${fn} scale. Use a component dimension or document an exception.`);
  }
}
