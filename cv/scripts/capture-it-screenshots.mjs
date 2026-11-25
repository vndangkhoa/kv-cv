#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('/mnt/data/Projects/kv-trimui/node_modules/puppeteer-core');

const OUT_DIR = process.argv[2] || '/tmp/it_fresh_shots';
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME = '/usr/bin/google-chrome';

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function run() {
  const kvOsServer = spawn(
    'python3',
    ['/mnt/data/Projects/kv-trimui/kv-os/webui/kv_tv_server.py', '--host', '127.0.0.1', '--port', '14550'],
    { stdio: 'ignore', detached: true }
  );

  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
  });

  try {
    await waitForServer('http://127.0.0.1:14550/');
    console.log('[cap] KV-OS WebUI server up on :14550');

    // 1. KV-OS WebUI v2.5.35 (Home, Apps, Settings, Library)
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
      await page.goto('http://127.0.0.1:14550/', { waitUntil: 'networkidle2', timeout: 20000 });
      await new Promise((r) => setTimeout(r, 1500));
      await page.screenshot({ path: path.join(OUT_DIR, 'kvos_home_live.png') });
      console.log('[cap] wrote kvos_home_live.png');

      // Apps tab
      await page.click('[data-target="view-apps"]');
      await new Promise((r) => setTimeout(r, 1500));
      await page.screenshot({ path: path.join(OUT_DIR, 'kvos_apps_live.png') });
      console.log('[cap] wrote kvos_apps_live.png');

      // Library tab
      await page.click('[data-target="view-vault"]');
      await new Promise((r) => setTimeout(r, 1500));
      await page.screenshot({ path: path.join(OUT_DIR, 'kvos_library_live.png') });
      console.log('[cap] wrote kvos_library_live.png');

      // Settings tab
      await page.click('[data-target="view-settings"]');
      await new Promise((r) => setTimeout(r, 1200));
      // Expand first expandable settings tree group if collapsed, without breaking layout
      await page.evaluate(() => {
        const treeBtn = document.querySelector('#view-settings .settings-tree-toggle, #view-settings .tree-group-header, #view-settings button');
        if (treeBtn && !document.querySelector('#view-settings .expanded')) treeBtn.click();
      });
      await new Promise((r) => setTimeout(r, 600));
      await page.screenshot({ path: path.join(OUT_DIR, 'kvos_settings_live.png') });
      console.log('[cap] wrote kvos_settings_live.png');
      await page.close();
    }

    // 2. syno.vndns.net (English, wait past build intro / capture packages)
    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 760, deviceScaleFactor: 2 });
      await page.evaluateOnNewDocument(() => {
        try { localStorage.setItem('kvapps-lang', 'en'); } catch {}
      });
      await page.goto('https://syno.vndns.net/', { waitUntil: 'networkidle2', timeout: 25000 });
      // Wait up to 16s for cooperative build intro to clear if present
      for (let i = 0; i < 16; i++) {
        const ready = await page.evaluate(() => {
          const hero = document.querySelector('#hero, .hero, h1');
          const overlay = document.querySelector('.ai-build-overlay, #ai-build-overlay, [class*="build-stage"]');
          const pkgs = document.querySelectorAll('#packages .pkg-card, #packages .card, .packages-grid > *').length;
          return (pkgs >= 6 && (!overlay || getComputedStyle(overlay).display === 'none' || getComputedStyle(overlay).opacity === '0'));
        });
        if (ready) break;
        await new Promise((r) => setTimeout(r, 1000));
      }
      // Make sure EN toggle clicked if page is still VI
      await page.evaluate(() => {
        const btn = Array.from(document.querySelectorAll('button, a')).find((el) => el.textContent.trim() === 'EN');
        if (btn) btn.click();
      });
      await new Promise((r) => setTimeout(r, 1000));
      await page.screenshot({ path: path.join(OUT_DIR, 'syno_hero_live.png') });
      console.log('[cap] wrote syno_hero_live.png');

      await page.setViewport({ width: 1360, height: 820, deviceScaleFactor: 2 });
      await page.evaluate(() => {
        const sec = document.querySelector('#packages') || document.querySelector('[id*="package"]');
        if (sec) sec.scrollIntoView({ behavior: 'instant', block: 'start' });
        else window.scrollTo(0, 820);
      });
      // Wait for cooperative build animation to complete cleanly on #packages
      for (let w = 0; w < 22; w++) {
        await new Promise((r) => setTimeout(r, 1000));
        const cursorsActive = await page.evaluate(() => {
          return document.querySelectorAll('[class*="cursor"], .ai-cursor, [data-cursor]').length;
        });
        if (w >= 4 && cursorsActive === 0) break;
      }
      await page.evaluate(() => {
        // Hide any residual fixed animation cursors if still hovering after completion
        document.querySelectorAll('[class*="cursor"], [id*="cursor"], [class*="build-hud"]').forEach((el) => {
          if (getComputedStyle(el).position === 'fixed' || getComputedStyle(el).position === 'absolute') {
            el.style.display = 'none';
          }
        });
      });
      await new Promise((r) => setTimeout(r, 400));
      await page.screenshot({ path: path.join(OUT_DIR, 'syno_packages_live.png') });
      console.log('[cap] wrote syno_packages_live.png');
      await page.close();
    } catch (e) {
      console.warn('[cap] syno capture err:', e.message);
    }

    // 3. KV-Tube (local docker UI :3241)
    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 760, deviceScaleFactor: 2 });
      await page.goto('http://127.0.0.1:3241/', { waitUntil: 'networkidle2', timeout: 20000 });
      await new Promise((r) => setTimeout(r, 2500));
      await page.screenshot({ path: path.join(OUT_DIR, 'kv_tube_live.png') });
      console.log('[cap] wrote kv_tube_live.png');
      await page.close();
    } catch (e) {
      console.warn('[cap] kv-tube (:3241) capture err:', e.message);
    }

    // 4. KV-TV Store (local docker UI :3456 or https://tv.vndns.net) in EN
    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 2 });
      const tvUrl = 'https://tv.vndns.net/';
      await page.goto(tvUrl, { waitUntil: 'networkidle2', timeout: 20000 });
      await new Promise((r) => setTimeout(r, 1500));
      await page.evaluate(() => {
        const langBtn = Array.from(document.querySelectorAll('button')).find((b) => /^(VI|EN)$/i.test(b.textContent.trim()));
        if (langBtn && langBtn.textContent.trim() === 'VI') langBtn.click();
      });
      await new Promise((r) => setTimeout(r, 1000));
      await page.screenshot({ path: path.join(OUT_DIR, 'kv_tv_en_live.png') });
      console.log('[cap] wrote kv_tv_en_live.png');
      await page.close();
    } catch (e) {
      console.warn('[cap] kv-tv capture err:', e.message);
    }

    // 5. Viet+ / VietC live website
    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
      await page.goto('https://vietc.khoavo.myds.me/', { waitUntil: 'networkidle2', timeout: 20000 });
      await new Promise((r) => setTimeout(r, 2000));
      await page.screenshot({ path: path.join(OUT_DIR, 'vietc_live.png') });
      console.log('[cap] wrote vietc_live.png');
      await page.close();
    } catch (e) {
      console.warn('[cap] vietc capture err:', e.message);
    }
  } finally {
    await browser.close();
    try { process.kill(-kvOsServer.pid, 'SIGTERM'); } catch {}
    try { kvOsServer.kill('SIGTERM'); } catch {}
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
