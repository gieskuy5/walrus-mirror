# 🪞 Walrus Mirror

**Censorship-Proof Web Archive** — Store any webpage permanently on decentralized storage with cryptographic proof on Sui blockchain.

![Walrus Mirror](https://img.shields.io/badge/Walrus-Storage-22d3ee) ![Sui](https://img.shields.io/badge/Sui-Network-4da2ff) ![Tatum](https://img.shields.io/badge/Tatum-RPC-ff6b35) ![License](https://img.shields.io/badge/License-MIT-green)

## 🎯 Problem

Web content disappears. Pages get censored, edited, or taken down. There's no trustless way to prove what a webpage contained at a specific point in time.

## 💡 Solution

**Walrus Mirror** archives any URL with:
1. **Full HTML capture** + **full-page screenshot** via headless browser
2. **Permanent storage** on [Walrus](https://walrus.xyz) decentralized network
3. **On-chain proof** — a ProofNFT minted on Sui containing blob IDs, SHA-256 hash, and timestamp
4. **Verification** — anyone can retrieve the archived content and verify the hash matches

## 🏗️ Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│   Frontend  │────▶│  Express API │────▶│  Puppeteer      │
│  (Archive)  │     │              │     │  (Scrape + SS)  │
└─────────────┘     └──────┬───────┘     └─────────────────┘
                           │
                    ┌──────┴───────┐
                    │              │
              ┌─────▼─────┐  ┌────▼─────┐
              │   Walrus   │  │   Sui    │
              │  (Storage) │  │  (Proof) │
              └───────────┘  └──────────┘
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla JS, Glassmorphism UI |
| Backend | Node.js, Express |
| Scraping | Puppeteer (headless Chrome) |
| Storage | Walrus Decentralized Storage |
| Blockchain | Sui Network (Move smart contract) |
| RPC | Tatum Sui Gateway |

## 📦 Project Structure

```
walrus-mirror/
├── contracts/              # Sui Move smart contract
│   ├── sources/
│   │   └── proof_nft.move  # ProofNFT module
│   └── Move.toml
├── src/
│   ├── config/
│   │   └── index.js        # Environment config loader
│   ├── services/
│   │   ├── scraper.js      # Puppeteer page capture
│   │   ├── walrus.js       # Walrus upload/retrieval
│   │   └── sui.js          # Sui client + NFT minting
│   ├── routes/
│   │   └── archive.js      # API route handlers
│   └── server.js           # Express entry point
├── public/
│   ├── index.html          # Frontend UI
│   ├── css/style.css       # Dark glassmorphism theme
│   └── js/app.js           # Client-side logic
├── .env.example            # Environment template
├── package.json
├── LICENSE
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18
- Sui CLI (for contract deployment)

### 1. Clone & Install

```bash
git clone https://github.com/gieskuy5/walrus-mirror.git
cd walrus-mirror
npm install
```

### 2. Configure

```bash
cp .env.example .env
# Edit .env with your Sui wallet and package ID
```

### 3. Deploy Contract (optional — testnet already deployed)

```bash
cd contracts
sui client publish --gas-budget 100000000
# Copy the package ID to .env
```

### 4. Run

```bash
npm start
# Server runs on http://localhost:3000
```

## 📡 API

### `POST /api/archive`

Archive a webpage.

```json
{
  "url": "https://example.com"
}
```

**Response:**
```json
{
  "success": true,
  "proof": {
    "url": "https://example.com",
    "title": "Example Domain",
    "htmlBlobId": "tW9k1PxZ5JeZGYPkYLSjm94X1IOnvNeV4zhN40pOxbU",
    "screenshotBlobId": "E2VM8c7RwvHe3WkqXm9_E16xlbz8P1tCUHQttzOvVQA",
    "contentHash": "ad308e8b...",
    "archivedAt": 1716494400,
    "txDigest": "GA7b69PPmrpLmiG3mhVwHgHPUUyHUUa3utEWmZogpaGb",
    "objectId": "0x357f06ac..."
  }
}
```

### `GET /api/recent`

List recent archives (max 20).

### `GET /api/health`

Health check endpoint.

## 🔐 Smart Contract

The `ProofNFT` is a Sui object containing:

| Field | Type | Description |
|-------|------|-------------|
| `url` | String | Original archived URL |
| `html_blob_id` | String | Walrus blob ID for HTML |
| `screenshot_blob_id` | String | Walrus blob ID for screenshot |
| `content_hash` | String | SHA-256 of original HTML |
| `archived_at` | u64 | Unix timestamp |
| `ai_summary` | String | AI-generated summary (optional) |

**Deployed on Sui Testnet:** `0x1b95ce02b27e279ba328ce7f40f2244f23401a795e6353e7bc7a1f8821abce23`

**Walrus Sites (frontend on-chain):** `0xac6bf8f97a49afb00490bcb17e5fe423bba71d7bdcdc4dd32527bacac52693c3`

## 🏆 Hackathon

Built for the [Tatum × Walrus Hackathon](https://tatum.io/tatum-x-walrus-hackathon) 2026.

**Tracks:**
- Best use of Walrus for decentralized storage
- Best use of Tatum MCP for blockchain interaction

## 📄 License

MIT — see [LICENSE](LICENSE)
