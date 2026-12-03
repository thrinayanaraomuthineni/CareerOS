import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  createCareerOSApp,
  isProductionFrontendMode,
  mountProductionStaticAssets,
  resolveDistDir,
} from '../../server.ts';
import { LocalFileStorageAdapter } from './storage.ts';

test('isProductionFrontendMode enables static dist serving on Cloud Run even when NODE_ENV is unset', () => {
  assert.equal(isProductionFrontendMode({ NODE_ENV: 'production' }), true);
  assert.equal(
    isProductionFrontendMode({
      NODE_ENV: 'development',
      K_SERVICE: 'careeros-your-career-engineered',
    }),
    true
  );
  assert.equal(
    isProductionFrontendMode({
      K_SERVICE: 'careeros-your-career-engineered',
    }),
    true
  );
  assert.equal(
    isProductionFrontendMode({
      NODE_ENV: 'development',
      K_SERVICE: 'ais-dev-ruw4ajpezdct4zt7cwxjuu',
      APPLET_ID: 'b644e57e',
    }),
    false
  );
  assert.equal(isProductionFrontendMode({ NODE_ENV: 'development' }), false);
});

test('mountProductionStaticAssets serves real JS/CSS MIME types, no-cache index.html, SPA routes, and real non-HTML 404 for missing /assets/*', async () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'careeros-static-test-'));
  const distDir = path.join(tmpRoot, 'dist');
  const assetsDir = path.join(distDir, 'assets');
  const dataDir = path.join(tmpRoot, 'data');
  fs.mkdirSync(assetsDir, { recursive: true });

  fs.writeFileSync(
    path.join(distDir, 'index.html'),
    '<!doctype html><html><head><script type="module" src="/assets/app-TEST1234.js"></script><link rel="stylesheet" href="/assets/app-TEST1234.css"></head><body><div id="root"></div></body></html>',
    'utf-8'
  );
  fs.writeFileSync(
    path.join(assetsDir, 'app-TEST1234.js'),
    'console.log("careeros ok");',
    'utf-8'
  );
  fs.writeFileSync(
    path.join(assetsDir, 'app-TEST1234.css'),
    'body { background: #050816; }',
    'utf-8'
  );

  const storage = new LocalFileStorageAdapter(dataDir);
  const app = createCareerOSApp(storage);
  mountProductionStaticAssets(app, distDir);

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    // Root HTML served with no-cache so browsers always pick up fresh asset hashes after deploys
    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    assert.ok(rootRes.headers.get('content-type')?.includes('text/html'));
    assert.ok(rootRes.headers.get('cache-control')?.includes('no-cache'));
    assert.ok((await rootRes.text()).includes('/assets/app-TEST1234.js'));

    // Deep SPA route falls back to index.html cleanly under Express 4
    const spaRes = await fetch(`${baseUrl}/discover/constellation`);
    assert.equal(spaRes.status, 200);
    assert.ok(spaRes.headers.get('content-type')?.includes('text/html'));
    assert.ok((await spaRes.text()).includes('<div id="root"></div>'));

    // Real JS and CSS assets return 200 with exact MIME types & immutable caching
    const jsRes = await fetch(`${baseUrl}/assets/app-TEST1234.js`);
    assert.equal(jsRes.status, 200);
    assert.ok(jsRes.headers.get('content-type')?.includes('javascript'));
    assert.ok(jsRes.headers.get('cache-control')?.includes('immutable'));

    const cssRes = await fetch(`${baseUrl}/assets/app-TEST1234.css`);
    assert.equal(cssRes.status, 200);
    assert.ok(cssRes.headers.get('content-type')?.includes('text/css'));
    assert.ok(cssRes.headers.get('cache-control')?.includes('immutable'));

    // Missing /assets/* MUST return real 404 text/plain, NEVER SPA HTML fallback
    const missingJs = await fetch(`${baseUrl}/assets/index-DmayJHLT.js`);
    assert.equal(missingJs.status, 404);
    assert.ok(!missingJs.headers.get('content-type')?.includes('text/html'));

    const missingCss = await fetch(`${baseUrl}/assets/index-CbUQvhO0.css`);
    assert.equal(missingCss.status, 404);
    assert.ok(!missingCss.headers.get('content-type')?.includes('text/html'));

    // Unknown /api/* returns JSON 404, not HTML
    const missingApi = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(missingApi.status, 404);
    assert.ok(missingApi.headers.get('content-type')?.includes('application/json'));

    // Existing /api/health continues to work
    const health = await fetch(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    const healthJson = (await health.json()) as { status: string };
    assert.equal(healthJson.status, 'ok');
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('compiled dist/index.html exists and every referenced /assets/* file exists on disk', () => {
  const distDir = resolveDistDir();
  const indexPath = path.resolve(distDir, 'index.html');
  assert.ok(fs.existsSync(indexPath), `Expected built index.html at ${indexPath}`);
  const html = fs.readFileSync(indexPath, 'utf-8');

  const assetRefs = Array.from(html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)).map(
    (m) => m[1]
  );
  assert.ok(assetRefs.length >= 2, 'Expected both JS and CSS /assets/* references in dist/index.html');

  for (const ref of assetRefs) {
    const filePath = path.resolve(distDir, ref.slice(1));
    assert.ok(fs.existsSync(filePath), `Missing built asset referenced by dist/index.html: ${ref}`);
    assert.ok(fs.statSync(filePath).size > 0, `Built asset is empty: ${ref}`);
  }
});
