import express from 'express';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import config from './config/index.js';
import { initSui } from './services/sui.js';
import archiveRouter from './routes/archive.js';
import tatumRouter from './routes/tatum.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Initialize services
initSui();

// Express app
const app = express();
app.use(express.json());

// Static frontend
app.use(express.static(join(__dirname, '../public')));

// API routes
app.use('/api', archiveRouter);
app.use('/api', tatumRouter);

// Start server
app.listen(config.port, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════╗');
  console.log('  ║       WALRUS MIRROR  v1.0.0          ║');
  console.log('  ╠══════════════════════════════════════╣');
  console.log(`  ║  Port:     ${String(config.port).padEnd(25)}║`);
  console.log(`  ║  Walrus:   testnet                   ║`);
  console.log(`  ║  Sui RPC:  tatum                     ║`);
  console.log(`  ║  Mint:     ${initSui ? 'enabled' : 'disabled'}                  ║`);
  console.log('  ╚══════════════════════════════════════╝');
  console.log('');
});

export default app;
