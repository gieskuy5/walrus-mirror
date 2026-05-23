import { readFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '../..');

// Load .env manually (no dotenv dependency)
function loadEnv() {
  const envPath = join(ROOT, '.env');
  if (!existsSync(envPath)) return {};
  const lines = readFileSync(envPath, 'utf-8').split('\n');
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...rest] = trimmed.split('=');
    env[key.trim()] = rest.join('=').trim().replace(/^["']|["']$/g, '');
  }
  return env;
}

const env = { ...loadEnv(), ...process.env };

export const config = {
  port: parseInt(env.PORT || '3000'),
  walrus: {
    publisher: env.WALRUS_PUBLISHER || 'https://publisher.walrus-testnet.walrus.space',
    aggregator: env.WALRUS_AGGREGATOR || 'https://aggregator.walrus-testnet.walrus.space',
    epochs: parseInt(env.WALRUS_EPOCHS || '5'),
  },
  sui: {
    rpc: env.SUI_RPC || 'https://sui-testnet.gateway.tatum.io',
    packageId: env.SUI_PACKAGE_ID || '0x0',
    privateKey: env.SUI_PRIVATE_KEY || '',
    address: env.SUI_ADDRESS || '',
  },
};

export default config;
