// Serves dist and checks the landing install box at phone, tablet and desktop
// widths. A command wraps only at a space or a <wbr>, never inside a token, and
// is never clipped. The Copy button is one row high, sits inside its box and
// does not cover the command.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const root = path.resolve('dist');
const chrome = process.env.CHROME_PATH || '/usr/bin/google-chrome';

function serve(dir) {
  return http.createServer((req, res) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    let file = path.join(dir, url);
    if (url.endsWith('/')) file = path.join(file, 'index.html');
    else if (!path.extname(file)) {
      if (fs.existsSync(file + '.html')) file += '.html';
      else if (fs.existsSync(path.join(file, 'index.html'))) file = path.join(file, 'index.html');
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.statusCode = 404;
        res.end('not found');
        return;
      }
      const types = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css',
        '.js': 'text/javascript',
        '.svg': 'image/svg+xml',
        '.woff2': 'font/woff2',
        '.xml': 'application/xml',
      };
      res.setHeader('content-type', types[path.extname(file)] || 'application/octet-stream');
      res.end(data);
    });
  });
}

if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error('dist/index.html is missing. Run npm run build first.');
  process.exit(1);
}

const server = serve(root);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  executablePath: chrome,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const widths = [
  { width: 320, maxLines: 3 },
  { width: 375, maxLines: 2 },
  { width: 390, maxLines: 2 },
  { width: 768, maxLines: 2 },
  { width: 1280, maxLines: 2 },
  { width: 1440, maxLines: 2, oneLine: [0, 1] },
];

let failed = false;
const lines = [];

for (const { width, maxLines, oneLine = [] } of widths) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  const boxes = await page.evaluate(() =>
    [...document.querySelectorAll('.console .cmd')].map((box) => {
      const text = box.querySelector('.t');
      const button = box.querySelector('.cp');
      if (!text || !button) return { missing: true };
      const b = box.getBoundingClientRect();
      const t = text.getBoundingClientRect();
      const c = button.getBoundingClientRect();

      let content = '';
      const allowed = new Set();
      for (const node of text.childNodes) {
        if (node.nodeName === 'WBR') allowed.add(content.length);
        else content += node.textContent;
      }
      for (let i = 1; i < content.length; i++) if (content[i - 1] === ' ') allowed.add(i);

      const range = document.createRange();
      const tops = [];
      const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (let i = 0; i < node.length; i++) {
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          tops.push(range.getClientRects()[0]?.top ?? NaN);
        }
      }
      const breaks = [];
      for (let i = 1; i < tops.length; i++) if (tops[i] > tops[i - 1] + 2) breaks.push(i);
      const bad = breaks.filter((i) => !allowed.has(i)).map((i) => `${content.slice(Math.max(0, i - 8), i)}|${content.slice(i, i + 8)}`);

      return {
        missing: false,
        clipped: text.scrollWidth > text.clientWidth + 0.5,
        inside: c.left >= b.left - 0.5 && c.right <= b.right + 0.5 && c.bottom <= b.bottom + 0.5 && t.right <= b.right + 0.5,
        overlap: t.right > c.left + 0.5 && t.left < c.right - 0.5 && t.bottom > c.top + 0.5 && t.top < c.bottom - 0.5,
        buttonHeight: Math.round(c.height),
        lines: breaks.length + 1,
        bad,
      };
    }),
  );
  const docWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  await context.close();

  if (boxes.length !== 3) {
    failed = true;
    lines.push(`FAIL ${width}px: expected three install commands (starter, global, project), found ${boxes.length}`);
  }
  boxes.forEach((box, i) => {
    if (box.missing) {
      failed = true;
      lines.push(`FAIL ${width}px box ${i + 1}: elements missing`);
      return;
    }
    const limit = oneLine.includes(i) ? 1 : maxLines;
    const ok = !box.clipped && box.inside && !box.overlap && box.buttonHeight <= 48 && box.lines <= limit && box.bad.length === 0;
    if (!ok) failed = true;
    lines.push(
      `${ok ? 'ok  ' : 'FAIL'} ${width}px box ${i + 1}: ${box.lines}/${limit} line(s), mid-token breaks ${box.bad.length ? box.bad.join(', ') : 'none'}, clipped ${box.clipped}, inside ${box.inside}, overlap ${box.overlap}, button ${box.buttonHeight}px`,
    );
  });
  const fits = docWidth <= width;
  if (!fits) failed = true;
  lines.push(`${fits ? 'ok  ' : 'FAIL'} ${width}px document scrollWidth ${docWidth}`);
}

await browser.close();
server.close();
console.log(lines.join('\n'));
console.log(failed ? 'FAIL' : 'PASS');
if (failed) process.exit(1);
