import { Router } from 'express';
import config from '../config/index.js';

const router = Router();

/**
 * Tatum-powered verification and on-chain data queries.
 * Demonstrates explicit Tatum RPC integration for hackathon judging.
 */

const TATUM_RPC = config.sui.rpc;

async function rpcCall(method, params) {
  const res = await fetch(TATUM_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      method,
      params,
      id: Date.now(),
    }),
  });
  const json = await res.json();
  if (json.error) throw new Error(json.error.message);
  return json.result;
}

/**
 * GET /api/verify/:txDigest
 * Verify an archive transaction on-chain via Tatum Sui RPC.
 * Returns full transaction details + created objects.
 */
router.get('/verify/:txDigest', async (req, res) => {
  const { txDigest } = req.params;

  try {
    console.log(`[tatum] Verifying tx: ${txDigest}`);

    // Query transaction via Tatum RPC
    const tx = await rpcCall('sui_getTransactionBlock', [
      txDigest,
      { showInput: true, showEffects: true, showObjectChanges: true, showEvents: true },
    ]);

    if (!tx) {
      return res.status(404).json({ error: 'Transaction not found on Sui network' });
    }

    // Extract created ProofNFT object
    const createdObjects = (tx.objectChanges || []).filter(c => c.type === 'created');
    const proofNft = createdObjects.find(c => c.objectType?.includes('proof_nft::ProofNFT'));

    // Extract event data (ArchiveCreated)
    const archiveEvent = (tx.events || []).find(e => e.type?.includes('ArchiveCreated'));

    const verification = {
      verified: true,
      txDigest,
      timestamp: tx.timestampMs ? new Date(parseInt(tx.timestampMs)).toISOString() : null,
      sender: tx.transaction?.data?.sender || null,
      gasUsed: tx.effects?.gasUsed || null,
      status: tx.effects?.status?.status || null,
      proofNft: proofNft ? {
        objectId: proofNft.objectId,
        objectType: proofNft.objectType,
        version: proofNft.version,
      } : null,
      event: archiveEvent ? archiveEvent.parsedJson : null,
      explorerUrl: `https://suiscan.xyz/testnet/tx/${txDigest}`,
      rpcProvider: 'Tatum Sui Gateway',
      rpcEndpoint: TATUM_RPC,
    };

    console.log(`[tatum] Verified: ${txDigest} — status: ${verification.status}`);
    res.json(verification);

  } catch (err) {
    console.error(`[tatum] Verify error:`, err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/nft/:objectId
 * Fetch ProofNFT on-chain data via Tatum Sui RPC.
 */
router.get('/nft/:objectId', async (req, res) => {
  const { objectId } = req.params;

  try {
    console.log(`[tatum] Fetching NFT: ${objectId}`);

    const obj = await rpcCall('sui_getObject', [
      objectId,
      { showContent: true, showType: true, showOwner: true },
    ]);

    if (!obj || !obj.data) {
      return res.status(404).json({ error: 'Object not found' });
    }

    const content = obj.data.content;
    const fields = content?.fields || {};

    const nftData = {
      objectId: obj.data.objectId,
      version: obj.data.version,
      digest: obj.data.digest,
      type: content?.type || null,
      owner: obj.data.owner,
      fields: {
        url: fields.url,
        html_blob_id: fields.html_blob_id,
        screenshot_blob_id: fields.screenshot_blob_id,
        content_hash: fields.content_hash,
        archived_at: fields.archived_at,
        ai_summary: fields.ai_summary,
      },
      walrusLinks: {
        html: fields.html_blob_id
          ? `https://aggregator.walrus-testnet.walrus.space/v1/blobs/${fields.html_blob_id}`
          : null,
        screenshot: fields.screenshot_blob_id
          ? `https://aggregator.walrus-testnet.walrus.space/v1/blobs/${fields.screenshot_blob_id}`
          : null,
      },
      explorerUrl: `https://suiscan.xyz/testnet/object/${objectId}`,
      rpcProvider: 'Tatum Sui Gateway',
    };

    console.log(`[tatum] NFT fetched: ${objectId}`);
    res.json(nftData);

  } catch (err) {
    console.error(`[tatum] NFT fetch error:`, err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/tatum/status
 * Show Tatum RPC integration status — for hackathon demo.
 */
router.get('/tatum/status', async (req, res) => {
  try {
    const [chainId, latestCheckpoint] = await Promise.all([
      rpcCall('sui_getChainIdentifier', []),
      rpcCall('sui_getLatestCheckpointSequenceNumber', []),
    ]);

    res.json({
      provider: 'Tatum',
      network: 'Sui Testnet',
      rpcEndpoint: TATUM_RPC,
      chainId,
      latestCheckpoint,
      status: 'connected',
      features: [
        'sui_getTransactionBlock',
        'sui_getObject',
        'sui_getChainIdentifier',
        'suix_getOwnedObjects',
        'sui_executeTransactionBlock',
      ],
    });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

/**
 * GET /api/tatum/proofs
 * List all ProofNFTs owned by our wallet via Tatum RPC.
 */
router.get('/tatum/proofs', async (req, res) => {
  try {
    const address = config.sui.address;
    if (!address) {
      return res.status(400).json({ error: 'No Sui address configured' });
    }

    const result = await rpcCall('suix_getOwnedObjects', [
      address,
      {
        filter: { StructType: `${config.sui.packageId}::proof_nft::ProofNFT` },
        options: { showContent: true, showType: true },
      },
      null,
      50,
    ]);

    const proofs = (result.data || []).map(item => {
      const fields = item.data?.content?.fields || {};
      return {
        objectId: item.data?.objectId,
        url: fields.url,
        content_hash: fields.content_hash,
        archived_at: fields.archived_at,
        html_blob_id: fields.html_blob_id,
        screenshot_blob_id: fields.screenshot_blob_id,
      };
    });

    res.json({
      owner: address,
      total: proofs.length,
      proofs,
      rpcProvider: 'Tatum Sui Gateway',
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
