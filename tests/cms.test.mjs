import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import worker, { applySiteContent } from '../worker.mjs';
import { defaultContent } from '../cms-content.mjs';

test('site content updates marked text and safe links', () => {
  const input = '<h1 data-cms="home.title">Before</h1><a href="tel:0" data-cms-href="header.phoneTel"><span data-cms="header.phone">Old</span></a>';
  const output = applySiteContent(input, { ...defaultContent, 'home.title': '<Road freight>', 'header.phoneTel': 'tel:+912024263737' });
  assert.match(output, /&lt;Road freight&gt;/);
  assert.match(output, /href="tel:\+912024263737"/);
  assert.match(output, /<span data-cms="header.phone">\+91 20 2426 3737<\/span>/);
});

test('public About page contains current live page sections', async () => {
  const html = await readFile(new URL('../public/about-us.html', import.meta.url), 'utf8');
  for (const phrase of ['Road freight built on trust.', 'From one route to a growing fleet', 'What guides each movement', 'Planning a shipment?']) {
    assert.ok(html.includes(phrase), `missing current page text: ${phrase}`);
  }
});

test('admin API rejects requests without a Cloudflare Access assertion', async () => {
  const response = await worker.fetch(new Request('https://kosaroadways.co.in/admin/api/content'), {
    CMS_CONTENT: { get: async () => null, put: async () => {} },
  });
  assert.equal(response.status, 401);
  assert.match((await response.json()).error, /Sign in through the Kosa dashboard/);
});

test('public page serves saved content without caching', async () => {
  const saved = { ...defaultContent, 'home.title': 'Updated heading' };
  const response = await worker.fetch(new Request('https://kosaroadways.co.in/'), {
    ASSETS: { fetch: async () => new Response('<h1 data-cms="home.title">Old heading</h1>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } }) },
    CMS_CONTENT: { get: async key => key === 'cms:published' ? saved : null },
  });
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Updated heading/);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
});
