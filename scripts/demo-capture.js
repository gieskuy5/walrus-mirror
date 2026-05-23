/**
 * Demo Video Script — captures screenshots of the full Walrus Mirror flow.
 * Outputs: /home/ubuntu/BOT/walrus-mirror/demo/ (numbered PNGs)
 */

import puppeteer from 'puppeteer';
import { mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = join(__dirname, '../demo');
mkdirSync(DEMO_DIR, { recursive: true });

const BASE = 'http://localhost:3000';
let shotNum = 0;

async function shot(page, name) {
  shotNum++;
  const filename = `${String(shotNum).padStart(2, '0')}_${name}.png`;
  await page.screenshot({ path: join(DEMO_DIR, filename), fullPage: false });
  console.log(`📸 ${filename}`);
}

async function run() {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 900 });

  // 1. Landing page
  console.log('\n=== DEMO: Walrus Mirror ===\n');
  await page.goto(BASE, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000)); // wait for animations
  await shot(page, 'landing');

  // 2. Type URL
  await page.click('#urlInput');
  await page.type('#urlInput', 'https://walrus.xyz', { delay: 50 });
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'url_typed');

  // 3. Click Archive
  await page.click('#archiveBtn');
  await new Promise(r => setTimeout(r, 1500));
  await shot(page, 'archiving_step1');

  await new Promise(r => setTimeout(r, 3000));
  await shot(page, 'archiving_step2');

  // 4. Wait for completion
  await page.waitForSelector('.proof-card.visible', { timeout: 90000 });
  await new Promise(r => setTimeout(r, 1000));
  await shot(page, 'proof_result');

  // 5. Scroll to recent
  await page.evaluate(() => {
    document.querySelector('.recent-section').scrollIntoView({ behavior: 'instant' });
  });
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'recent_archives');

  // 6. Show Tatum status
  await page.goto(`${BASE}/api/tatum/status`, { waitUntil: 'networkidle2' });
  await shot(page, 'tatum_status');

  // 7. Show verify endpoint
  const recentRes = await (await fetch(`${BASE}/api/recent`)).json();
  if (recentRes.length > 0) {
    const tx = recentRes[0].txDigest;
    await page.goto(`${BASE}/api/verify/${tx}`, { waitUntil: 'networkidle2' });
    await shot(page, 'verify_onchain');
  }

  // 8. Show proofs list
  await page.goto(`${BASE}/api/tatum/proofs`, { waitUntil: 'networkidle2' });
  await shot(page, 'tatum_proofs');

  await browser.close();
  console.log(`\n✅ Demo complete — ${shotNum} screenshots saved to ${DEMO_DIR}\n`);
}

run().catch(err => {
  console.error('Demo failed:', err.message);
  process.exit(1);
});
