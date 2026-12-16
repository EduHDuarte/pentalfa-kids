// build.mjs: the deny-list (R-05, check 2), inlining into one page, and the size limit (R-46).
// R-01 and R-04 on the built file: test/browser/test_page.py.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { denied, assemble, MAX_BYTES, DENY, DENY_CSS } from '../../build.mjs';

test('the deny-list refuses APIs Chrome added after 74', () => {
  const samples = {
    'structuredClone(x)': 'structuredClone',
    'a.at(-1)': '.at(',
    's.replaceAll("a","b")': 'replaceAll',
    'Object.hasOwn(o,"k")': 'Object.hasOwn',
    'Promise.allSettled(ps)': 'Promise.allSettled',
    'Promise.any(ps)': 'Promise.any',
    'el.replaceChildren()': 'replaceChildren',
    'new WeakRef(o)': 'WeakRef',
    'a.findLast(f)': 'findLast',
    'a.toSorted()': 'toSorted',
  };
  for (const [code, api] of Object.entries(samples)) {
    assert.ok(denied(code, '').some((d) => d.pattern === api), code);
  }
  assert.ok(denied('', 'div{aspect-ratio:1}').length > 0);
  assert.ok(denied('', 'a{inset:0}').length > 0);
  assert.ok(denied('', 'a:has(b){}').length > 0);
});

test('every deny-list entry names the Chrome version that added it and its source', () => {
  for (const d of [...DENY, ...DENY_CSS]) {
    assert.ok(d.chrome > 74, d.pattern);
    assert.match(d.source, /^https:\/\/developer\.mozilla\.org\//);
  }
});

test('the deny-list passes code that only uses Chrome 74 APIs', () => {
  const ok = 'document.createElementNS(n,"g");el.setAttribute("x",1);[1,2].includes(1);'
    + 'Object.entries(o);requestAnimationFrame(f);matchMedia("(prefers-reduced-motion: reduce)")';
  assert.deepEqual(denied(ok, 'html,body{margin:0;touch-action:none;overscroll-behavior:none}'), []);
});

test('assemble inlines the CSS and the script into the page, with no external reference', () => {
  const page = '<html><head><style>/*CSS*/</style></head><body><script>/*JS*/</script></body></html>';
  const out = assemble(page, 'body{margin:0}', 'var s="</script>";');
  assert.ok(out.includes('body{margin:0}'));
  assert.ok(out.includes('var s="<\\/script>";'), 'a closing tag inside the script is escaped');
  assert.equal(out.match(/<script/g).length, 1);
});

test('R-46: the limit is 1 MB', () => {
  assert.equal(MAX_BYTES, 1_000_000);
});
