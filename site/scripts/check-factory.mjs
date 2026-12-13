import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const chrome = process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/usr/bin/google-chrome';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || chrome });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const audio = await page.context().newCDPSession(page);
  let contexts = 0, tones = 0;
  audio.on('WebAudio.contextCreated', () => contexts++);
  audio.on('WebAudio.audioNodeCreated', ({ node }) => {
    if (node.nodeType === 'Oscillator') tones++;
  });
  await audio.send('WebAudio.enable');
  await page.addInitScript(() => {
    window.AudioContext = class extends AudioContext {
      get state() { return this.interrupted ? 'interrupted' : super.state; }
      async resume() {
        await super.resume();
        this.interrupted = false;
        window.interruptAudio = () => { this.interrupted = true; };
      }
    };
  });
  await page.goto(process.argv[2] || 'http://localhost:4321/');
  const figure = page.locator('#assembly-line');
  const sound = figure.getByRole('button', { name: 'Sound effects' });
  assert.equal(await sound.getAttribute('aria-pressed'), 'false');
  const next = figure.locator('[data-by="1"]');
  await next.click();
  assert.equal(contexts, 0, 'Audio started before opt-in');
  await sound.click();
  assert.equal(await sound.getAttribute('aria-pressed'), 'true');
  const beforeStep = tones;
  await next.click();
  assert.ok(tones > beforeStep, 'Manual step did not play its station cue');
  assert.equal(contexts, 1);
  await page.evaluate(() => window.interruptAudio());
  const beforeRecovery = tones;
  await next.click();
  assert.ok(tones > beforeRecovery, 'Next did not resume interrupted audio');
  assert.equal(contexts, 1, 'Recovery replaced the audio context');
  const beforeMute = tones;
  await sound.focus();
  await page.keyboard.press('Space');
  assert.equal(await sound.getAttribute('aria-pressed'), 'false');
  await next.click();
  assert.equal(tones, beforeMute, 'Muted step played a cue');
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
