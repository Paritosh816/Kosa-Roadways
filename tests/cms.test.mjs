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

test('admin saves a draft and publishes only after explicit publish', async () => {
  const keyPair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const jwk = { ...await crypto.subtle.exportKey('jwk', keyPair.publicKey), kid: 'unit-test-key', alg: 'RS256' };
  const claims = { iss: 'https://kosa-test.cloudflareaccess.com', aud: ['kosa-test-aud'], exp: Math.floor(Date.now() / 1000) + 60, nbf: Math.floor(Date.now() / 1000) - 1 };
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: jwk.kid, typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const signature = Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keyPair.privateKey, new TextEncoder().encode(`${header}.${payload}`))).toString('base64url');
  const assertion = `${header}.${payload}.${signature}`;
  const originalFetch = globalThis.fetch;
  const values = new Map();
  const env = {
    CF_ACCESS_TEAM_DOMAIN: 'kosa-test.cloudflareaccess.com',
    CF_ACCESS_AUD: 'kosa-test-aud',
    CMS_CONTENT: { get: async (key, type) => { const value = values.get(key); return value == null ? null : type === 'json' ? JSON.parse(value) : value; }, put: async (key, value) => values.set(key, value) },
    ASSETS: { fetch: async () => new Response('<h1 data-cms="home.title">Old heading</h1>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } }) },
  };
  globalThis.fetch = async () => new Response(JSON.stringify({ keys: [jwk] }), { headers: { 'Content-Type': 'application/json' } });
  const adminRequest = (method, body) => new Request('https://kosaroadways.co.in/admin/api/content', {
    method,
    headers: { 'CF-Access-Jwt-Assertion': assertion, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  try {
    const draft = { ...defaultContent, 'home.title': 'Draft heading' };
    const saved = await worker.fetch(adminRequest('PUT', draft), env);
    assert.equal(saved.status, 200);
    const before = await worker.fetch(new Request('https://kosaroadways.co.in/'), env);
    assert.match(await before.text(), /Industrial road freight from Pune\./);
    assert.doesNotMatch(await (async () => worker.fetch(new Request('https://kosaroadways.co.in/'), env).then(response => response.text()))(), /Draft heading/);
    const published = await worker.fetch(adminRequest('POST', { action: 'publish' }), env);
    assert.equal(published.status, 200);
    const after = await worker.fetch(new Request('https://kosaroadways.co.in/'), env);
    assert.match(await after.text(), /Draft heading/);
    assert.ok([...values.keys()].some(key => key.startsWith('cms:history:')));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
