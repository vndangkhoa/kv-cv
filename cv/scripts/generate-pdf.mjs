#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'output');

const CREATIVE_OUT = path.join(OUT_DIR, 'Khoa_Vo_AI_Creative_Manager_Portfolio_CV.pdf');
const CREATIVE_TOP = path.join(ROOT, 'Khoa_Vo_AI_Creative_Manager_Portfolio_CV.pdf');

const IT_OUT = path.join(OUT_DIR, 'Khoa_Vo_IT_Systems_Architect_Portfolio_CV.pdf');
const IT_TOP = path.join(ROOT, 'Khoa_Vo_IT_Systems_Architect_Portfolio_CV.pdf');

const FULL_OUT = path.join(OUT_DIR, 'Khoa_Vo_Full_Portfolio_CV.pdf');
const FULL_TOP = path.join(ROOT, 'Khoa_Vo_Full_Portfolio_CV.pdf');

fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const cleanRel = urlPath === '/' ? 'src/portfolio.html' : urlPath.replace(/^\/+/, '');
  const filePath = path.resolve(ROOT, cleanRel);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, buf) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(buf);
  });
});

async function printHtmlToPdf(targetUrl, outPath) {
  const chromeArgs = [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--no-pdf-header-footer',
    '--virtual-time-budget=12000',
    `--print-to-pdf=${outPath}`,
    targetUrl,
  ];

  await new Promise((resolve, reject) => {
    const child = spawn('/usr/bin/google-chrome', chromeArgs, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', (d) => { stderr += d.toString(); });
    child.on('close', (code) => {
      if (code === 0 && fs.existsSync(outPath)) {
        resolve();
      } else {
        reject(new Error(`Chrome failed (code=${code}): ${stderr}`));
      }
    });
  });
}

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
console.log(`[pdf] Serving ${ROOT} on http://127.0.0.1:${port}/`);

try {
  await printHtmlToPdf(`http://127.0.0.1:${port}/src/portfolio.html`, CREATIVE_OUT);
  fs.copyFileSync(CREATIVE_OUT, CREATIVE_TOP);
  console.log(`[pdf] Wrote ${CREATIVE_OUT} (${(fs.statSync(CREATIVE_OUT).size / (1024 * 1024)).toFixed(2)} MB)`);

  await printHtmlToPdf(`http://127.0.0.1:${port}/src/it-portfolio.html`, IT_OUT);
  fs.copyFileSync(IT_OUT, IT_TOP);
  console.log(`[pdf] Wrote ${IT_OUT} (${(fs.statSync(IT_OUT).size / (1024 * 1024)).toFixed(2)} MB)`);

  execFileSync('pdfunite', [CREATIVE_OUT, IT_OUT, FULL_OUT]);
  fs.copyFileSync(FULL_OUT, FULL_TOP);
  console.log(`[pdf] Merged ${FULL_OUT} (${(fs.statSync(FULL_OUT).size / (1024 * 1024)).toFixed(2)} MB)`);
} finally {
  server.close();
}
