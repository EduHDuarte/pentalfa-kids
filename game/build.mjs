// Builds dist/pentalfa.html: src/main.js bundled by esbuild (target chrome74, IIFE) and inlined
// with src/page.css into src/page.html (architecture.md, *Build, run and distribute*).
// Fails if esbuild cannot lower the syntax to chrome74, if the bundle or the CSS uses an API on
// the deny-list (R-05, check 2), or if the file is over 1 MB (R-46).
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

export const MAX_BYTES = 1_000_000;

const MDN = 'https://developer.mozilla.org/en-US/docs/Web/';
// APIs Chrome added after 74 that modern code reaches for. `chrome` is the first Chrome (desktop
// and Android) that has it, from MDN's browser-compatibility table on the page named.
export const DENY = [
  { pattern: 'structuredClone', re: /\bstructuredClone\b/, chrome: 98, source: `${MDN}API/structuredClone` },
  { pattern: '.at(', re: /\.at\(/, chrome: 92, source: `${MDN}JavaScript/Reference/Global_Objects/Array/at` },
  { pattern: 'replaceAll', re: /\breplaceAll\b/, chrome: 85, source: `${MDN}JavaScript/Reference/Global_Objects/String/replaceAll` },
  { pattern: 'Object.hasOwn', re: /\bObject\.hasOwn\b/, chrome: 93, source: `${MDN}JavaScript/Reference/Global_Objects/Object/hasOwn` },
  { pattern: 'Promise.allSettled', re: /\ballSettled\b/, chrome: 76, source: `${MDN}JavaScript/Reference/Global_Objects/Promise/allSettled` },
  { pattern: 'Promise.any', re: /\bPromise\.any\b/, chrome: 85, source: `${MDN}JavaScript/Reference/Global_Objects/Promise/any` },
  { pattern: 'AggregateError', re: /\bAggregateError\b/, chrome: 85, source: `${MDN}JavaScript/Reference/Global_Objects/AggregateError` },
  { pattern: 'replaceChildren', re: /\breplaceChildren\b/, chrome: 86, source: `${MDN}API/Element/replaceChildren` },
  { pattern: 'WeakRef', re: /\bWeakRef\b/, chrome: 84, source: `${MDN}JavaScript/Reference/Global_Objects/WeakRef` },
  { pattern: 'FinalizationRegistry', re: /\bFinalizationRegistry\b/, chrome: 84, source: `${MDN}JavaScript/Reference/Global_Objects/FinalizationRegistry` },
  { pattern: 'findLast', re: /\bfindLast(Index)?\b/, chrome: 97, source: `${MDN}JavaScript/Reference/Global_Objects/Array/findLast` },
  { pattern: 'toSorted', re: /\bto(Sorted|Reversed|Spliced)\b/, chrome: 110, source: `${MDN}JavaScript/Reference/Global_Objects/Array/toSorted` },
  { pattern: 'Object.groupBy', re: /\bgroupBy\b/, chrome: 117, source: `${MDN}JavaScript/Reference/Global_Objects/Object/groupBy` },
  { pattern: 'Array.fromAsync', re: /\bfromAsync\b/, chrome: 121, source: `${MDN}JavaScript/Reference/Global_Objects/Array/fromAsync` },
  { pattern: 'crypto.randomUUID', re: /\brandomUUID\b/, chrome: 92, source: `${MDN}API/Crypto/randomUUID` },
  { pattern: 'Intl.Segmenter', re: /\bSegmenter\b/, chrome: 87, source: `${MDN}JavaScript/Reference/Global_Objects/Intl/Segmenter` },
  { pattern: 'Intl.DisplayNames', re: /\bDisplayNames\b/, chrome: 81, source: `${MDN}JavaScript/Reference/Global_Objects/Intl/DisplayNames` },
  { pattern: 'AbortSignal.timeout', re: /\bAbortSignal\.timeout\b/, chrome: 103, source: `${MDN}API/AbortSignal/timeout_static` },
  { pattern: 'scheduler.postTask', re: /\bpostTask\b/, chrome: 94, source: `${MDN}API/Scheduler/postTask` },
  { pattern: 'CSS.registerProperty', re: /\bregisterProperty\b/, chrome: 78, source: `${MDN}API/CSS/registerProperty_static` },
];
export const DENY_CSS = [
  { pattern: 'aspect-ratio', re: /aspect-ratio\s*:/, chrome: 88, source: `${MDN}CSS/aspect-ratio` },
  { pattern: 'inset', re: /(^|[;{\s])inset\s*:/, chrome: 87, source: `${MDN}CSS/inset` },
  { pattern: ':has(', re: /:has\(/, chrome: 105, source: `${MDN}CSS/:has` },
  { pattern: ':is(', re: /:is\(/, chrome: 88, source: `${MDN}CSS/:is` },
  { pattern: ':where(', re: /:where\(/, chrome: 88, source: `${MDN}CSS/:where` },
  { pattern: '@container', re: /@container/, chrome: 105, source: `${MDN}CSS/@container` },
  { pattern: 'color-mix(', re: /color-mix\(/, chrome: 111, source: `${MDN}CSS/color_value/color-mix` },
  { pattern: 'dvh/svh/lvh', re: /\d(d|s|l)v(h|w)\b/, chrome: 108, source: `${MDN}CSS/length` },
];

/** The deny-list entries that `js` or `css` use. */
export function denied(js, css) {
  return [
    ...DENY.filter((d) => d.re.test(js)),
    ...DENY_CSS.filter((d) => d.re.test(css)),
  ].map(({ pattern, chrome, source }) => ({ pattern, chrome, source }));
}

/** Inline CSS and the script into the page's placeholders. */
export function assemble(page, css, js) {
  const safe = js.replace(/<\/script/gi, '<\\/script');
  return page.replace('/*CSS*/', () => css).replace('/*JS*/', () => safe);
}

async function main() {
  const here = dirname(fileURLToPath(import.meta.url));
  const { build } = await import('esbuild');
  const result = await build({
    entryPoints: [join(here, 'src/main.js')],
    bundle: true,
    format: 'iife',
    target: 'chrome74',
    minify: true,
    legalComments: 'none',
    charset: 'utf8',
    write: false,
    logLevel: 'error',
  });
  const js = result.outputFiles[0].text;
  const css = readFileSync(join(here, 'src/page.css'), 'utf8');
  const bad = denied(js, css);
  if (bad.length) {
    for (const d of bad) console.error(`deny-list: ${d.pattern} (Chrome ${d.chrome}) — ${d.source}`);
    process.exit(1);
  }
  const html = assemble(readFileSync(join(here, 'src/page.html'), 'utf8'), css.trim(), js.trim());
  mkdirSync(join(here, 'dist'), { recursive: true });
  const out = join(here, 'dist/pentalfa.html');
  writeFileSync(out, html);
  const size = statSync(out).size;
  if (size > MAX_BYTES) {
    console.error(`dist/pentalfa.html is ${size} bytes, over ${MAX_BYTES} (R-46)`);
    process.exit(1);
  }
  console.log(`dist/pentalfa.html ${size} bytes (target chrome74, deny-list clean)`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
