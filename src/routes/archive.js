import { Router } from 'express';
import crypto from 'crypto';
import { scrapeUrl } from '../services/scraper.js';
import { uploadBlob, getBlobUrl } from '../services/walrus.js';
import { mintProofNFT, canMint } from '../services/sui.js';

const router = Router();

// In-memory store (demo — production would index from Sui events)
const archives = [];

/**
 * POST /api/archive
 * Body: { url: string }
 */
router.post('/archive', async (req, res) => {
  const { url } = req.body;

  if (!url || !/^https?:\/\//.test(url)) {
    return res.status(400).json({ error: 'Invalid URL. Must start with http:// or https://' });
  }

  try {
    console.log(`[archive] Starting: ${url}`);

    // 1. Scrape
    console.log('[archive] Scraping...');
    const { html, screenshot, title } = await scrapeUrl(url);

    // 2. Hash
    const contentHash = crypto.createHash('sha256').update(html).digest('hex');
    console.log(`[archive] SHA-256: ${contentHash.slice(0, 16)}...`);

    // 3. Upload to Walrus
    console.log('[archive] Uploading HTML to Walrus...');
    const htmlBlobId = await uploadBlob(Buffer.from(html, 'utf-8'));
    console.log(`[archive] HTML blob: ${htmlBlobId}`);

    console.log('[archive] Uploading screenshot to Walrus...');
    const screenshotBlobId = await uploadBlob(screenshot);
    console.log(`[archive] Screenshot blob: ${screenshotBlobId}`);

    // 4. Mint ProofNFT
    const archivedAt = Math.floor(Date.now() / 1000);
    console.log('[archive] Minting ProofNFT on Sui...');
    const { txDigest, objectId } = await mintProofNFT({
      url,
      htmlBlobId,
      screenshotBlobId,
      contentHash,
      archivedAt,
      aiSummary: '',
    });
    console.log(`[archive] Minted: tx=${txDigest} obj=${objectId}`);

    // 5. Store result
    const proof = {
      id: archives.length + 1,
      url,
      title,
      htmlBlobId,
      screenshotBlobId,
      contentHash,
      archivedAt,
      txDigest,
      objectId,
      walrusHtmlUrl: getBlobUrl(htmlBlobId),
      walrusScreenshotUrl: getBlobUrl(screenshotBlobId),
      suiExplorerUrl: txDigest !== 'dev-mode'
        ? `https://suiscan.xyz/testnet/tx/${txDigest}`
        : null,
    };
    archives.unshift(proof);

    console.log(`[archive] Done: ${url}`);
    res.json({ success: true, proof });

  } catch (err) {
    console.error('[archive] Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/proof/:id
 */
router.get('/proof/:id', (req, res) => {
  const proof = archives.find(a => a.id === parseInt(req.params.id));
  if (!proof) return res.status(404).json({ error: 'Not found' });
  res.json(proof);
});

/**
 * GET /api/recent
 */
router.get('/recent', (req, res) => {
  res.json(archives.slice(0, 20));
});

/**
 * GET /api/health
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0',
    archives: archives.length,
    mintEnabled: canMint(),
  });
});

export default router;
