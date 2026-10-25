import test from 'node:test';
import assert from 'node:assert/strict';
import { parseVisualiserMessage, visualiserNavAction, VISUALISER_ORIGIN, VISUALISER_URL } from '../src/lib/visualiser.ts';

test('visualiser bridge accepts only a sourced whatsapp_click with text', () => {
  const ok = JSON.stringify({ source: 'hds-visualiser', type: 'whatsapp_click', text: 'Hi William, I like *Sienna Oak*… [Ref: VIS-WEB]' });
  assert.deepEqual(parseVisualiserMessage(ok), { type: 'whatsapp_click', text: 'Hi William, I like *Sienna Oak*… [Ref: VIS-WEB]' });
  const bad = [
    'oops', 'null', '[]', '{}', 42, undefined, null,
    '{"source":"evil","type":"whatsapp_click","text":"hi"}',
    '{"source":"hds-visualiser","type":"whatsapp_click"}',
    '{"source":"hds-visualiser","type":"whatsapp_click","text":"   "}',
    '{"source":"hds-visualiser","type":"whatsapp_click","text":123}',
    '{"source":"hds-visualiser","type":"ready"}',
    '{"source":"hds-visualiser","type":"open","url":"javascript:alert(1)"}',
    JSON.stringify({ source: 'hds-visualiser', type: 'whatsapp_click', text: 'x'.repeat(4001) }),
    ' '.repeat(16385),
  ];
  for (const body of bad) assert.equal(parseVisualiserMessage(body as any), null, String(body).slice(0, 60));
});

test('visualiser navigation stays on origin, externalizes https, blocks the rest', () => {
  assert.equal(visualiserNavAction(VISUALISER_URL), 'stay');
  assert.equal(visualiserNavAction(`${VISUALISER_ORIGIN}/?colour=sienna-oak`), 'stay');
  assert.equal(visualiserNavAction('https://wa.me/27787060895?text=x'), 'external');
  assert.equal(visualiserNavAction('https://hdsgroup.co.za/'), 'external');
  assert.equal(visualiserNavAction('https://3dkitchen-khaki.vercel.app.evil.test/'), 'external');
  for (const url of ['javascript:alert(1)', 'file:///etc/passwd', 'intent://x', 'data:text/html,hi', 'http://3dkitchen-khaki.vercel.app/']) {
    assert.equal(visualiserNavAction(url), 'block', url);
  }
});
