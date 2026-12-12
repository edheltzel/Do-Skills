import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const chrome = process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/usr/bin/google-chrome';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || chrome });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.goto(process.argv[2] || 'http://localhost:4321/');
  const figure = page.locator('#assembly-line');
  const group = figure.locator('.factory-hit').first();
  const details = figure.locator('[data-readout]');
  const command = figure.locator('[data-step]:not([hidden]) code');
  await group.hover();
  assert.ok(await command.isVisible(), 'Hover hid the station command');
  await group.click();
  await details.hover();
  assert.ok(await command.isVisible() && await details.isVisible(), 'Both lines must stay visible');
  assert.equal(await details.innerText(), await group.getAttribute('aria-label'));
  await group.hover();
  await page.keyboard.press('Escape');
  assert.ok(await details.isHidden(), 'Escape must dismiss the details even under the pointer');
  assert.ok(await group.evaluate(button => button === document.activeElement), 'Escape moved focus');
  await page.keyboard.press('Enter');
  assert.ok(await details.isVisible());
  await page.keyboard.press('Space');
  assert.ok(await details.isHidden());
} finally {
  await browser.close();
}
