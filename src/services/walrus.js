import config from '../config/index.js';

const { publisher, aggregator, epochs } = config.walrus;

/**
 * Upload data to Walrus decentralized storage.
 * @param {Buffer|string} data - Content to store
 * @param {number} [customEpochs] - Storage duration in epochs
 * @returns {string} blobId
 */
export async function uploadBlob(data, customEpochs) {
  const ep = customEpochs || epochs;
  const res = await fetch(`${publisher}/v1/blobs?epochs=${ep}`, {
    method: 'PUT',
    body: data instanceof Buffer ? data : Buffer.from(data, 'utf-8'),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Walrus upload failed: ${res.status} ${text}`);
  }

  const json = await res.json();

  if (json.newlyCreated) {
    return json.newlyCreated.blobObject.blobId;
  }
  if (json.alreadyCertified) {
    return json.alreadyCertified.blobId;
  }

  throw new Error('Unexpected Walrus response: ' + JSON.stringify(json));
}

/**
 * Get the public retrieval URL for a blob.
 * @param {string} blobId
 * @returns {string} URL
 */
export function getBlobUrl(blobId) {
  return `${aggregator}/v1/blobs/${blobId}`;
}
