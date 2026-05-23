import puppeteer from 'puppeteer';

const BROWSER_ARGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--disable-gpu',
];

/**
 * Scrape a URL — returns HTML content, full-page screenshot, and page title.
 * @param {string} url - Target URL to archive
 * @param {object} options - { width, height, timeout }
 * @returns {{ html: string, screenshot: Buffer, title: string }}
 */
export async function scrapeUrl(url, options = {}) {
  const { width = 1280, height = 800, timeout = 30000 } = options;

  const browser = await puppeteer.launch({
    headless: 'new',
    args: BROWSER_ARGS,
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width, height });
    await page.goto(url, { waitUntil: 'networkidle2', timeout });

    const html = await page.content();
    const screenshot = await page.screenshot({ type: 'png', fullPage: true });
    const title = await page.title();

    return { html, screenshot, title };
  } finally {
    await browser.close();
  }
}
