import { SuiClient } from '@mysten/sui/client';
import { Transaction } from '@mysten/sui/transactions';
import { Ed25519Keypair } from '@mysten/sui/keypairs/ed25519';
import { decodeSuiPrivateKey } from '@mysten/sui/cryptography';
import config from '../config/index.js';

const MODULE = 'proof_nft';

let client = null;
let keypair = null;

/**
 * Initialize Sui client and keypair.
 * Called once at startup.
 */
export function initSui() {
  client = new SuiClient({ url: config.sui.rpc });

  if (config.sui.privateKey) {
    const { secretKey } = decodeSuiPrivateKey(config.sui.privateKey);
    keypair = Ed25519Keypair.fromSecretKey(secretKey);
  }
}

/**
 * Check if minting is available (keypair + package deployed).
 */
export function canMint() {
  return !!(keypair && config.sui.packageId && config.sui.packageId !== '0x0');
}

/**
 * Mint a ProofNFT on Sui.
 * @param {object} params
 * @returns {{ txDigest: string, objectId: string|null }}
 */
export async function mintProofNFT({ url, htmlBlobId, screenshotBlobId, contentHash, archivedAt, aiSummary }) {
  if (!canMint()) {
    return { txDigest: 'dev-mode', objectId: null };
  }

  const tx = new Transaction();
  tx.moveCall({
    target: `${config.sui.packageId}::${MODULE}::archive`,
    arguments: [
      tx.pure.string(url),
      tx.pure.string(htmlBlobId),
      tx.pure.string(screenshotBlobId),
      tx.pure.string(contentHash),
      tx.pure.u64(archivedAt),
      tx.pure.string(aiSummary || ''),
    ],
  });

  const result = await client.signAndExecuteTransaction({
    signer: keypair,
    transaction: tx,
    options: { showEffects: true, showObjectChanges: true },
  });

  const created = result.objectChanges?.find(c => c.type === 'created');
  return {
    txDigest: result.digest,
    objectId: created?.objectId || null,
  };
}

/**
 * Get Sui client instance (for health checks, queries).
 */
export function getClient() {
  return client;
}
