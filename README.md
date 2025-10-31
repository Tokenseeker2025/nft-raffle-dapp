# NFT Raffle DApp 🎫

> **BlockDAG Buildathon Submission** - A decentralized innovation for the BlockDAG ecosystem

A transparent, on-chain NFT raffle platform built on Solana using the Anchor framework. Create provably fair raffles for your NFTs with automatic winner selection and prize distribution.

**Built by:** [@ScamHoundCrypto](https://twitter.com/ScamHoundCrypto)

## 🎯 MVP Features

### For Hosts:
- ✅ Create a raffle for one specific NFT
- ✅ Set a specific end time for the raffle
- ✅ Secure NFT escrow during raffle period

### For Participants:
- ✅ View all active raffles
- ✅ Enter raffles (one entry per wallet)
- ✅ Free participation

### System Features:
- ✅ Secure NFT vault using Program Derived Addresses (PDAs)
- ✅ Provably random winner selection using on-chain data
- ✅ Automatic NFT transfer to winner
- ✅ Transparent raffle lifecycle

## 🏗️ Project Structure

```
nft-raffle-dapp/
├── Anchor.toml              # Anchor configuration
├── package.json             # Node.js dependencies
├── tsconfig.json           # TypeScript configuration
├── programs/
│   └── nft-raffle/
│       ├── Cargo.toml      # Rust program dependencies
│       └── src/
│           └── lib.rs      # Main Solana program
├── tests/
│   └── nft-raffle.ts       # Program tests
├── migrations/
│   └── deploy.js           # Deployment script
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── components/
│   │   │   ├── HomePage.tsx
│   │   │   ├── CreateRafflePage.tsx
│   │   │   ├── RaffleDetailPage.tsx
│   │   │   └── Header.tsx
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
└── app/
    └── index.html          # Simple HTML demo
```

## 🔧 Smart Contract Architecture

### Core Instructions

1. **`create_raffle(end_timestamp)`**
   - Creates new raffle account with PDA
   - Transfers NFT from host to secure vault
   - Sets raffle parameters and end time
   - Initializes empty participants array

2. **`enter_raffle()`**
   - Validates raffle is active and user hasn't entered
   - Adds participant's wallet to participants array
   - Free entry (no SOL required)

3. **`select_winner()`**
   - Can be called by anyone after end_timestamp
   - Uses on-chain randomness (slot + timestamp)
   - Selects winner from participants array
   - Transfers NFT from vault to winner
   - Marks raffle as finalized

### Account Structure

```rust
#[account]
pub struct Raffle {
    pub authority: Pubkey,          // Raffle creator
    pub prize_mint: Pubkey,         // NFT mint address
    pub end_timestamp: i64,         // When raffle ends
    pub winner: Option<Pubkey>,     // Winner (after selection)
    pub participants: Vec<Pubkey>,  // All entries
    pub is_finalized: bool,         // Raffle completed
    pub created_at: i64,           // Creation timestamp
    pub bump: u8,                  // PDA bump
}
```

## 🚀 Quick Start

### Prerequisites

1. **Node.js** (v16+) - [Download here](https://nodejs.org/)
2. **Rust** - [Install here](https://rustup.rs/)
3. **Solana CLI** - [Install guide](https://docs.solana.com/cli/install-solana-cli-tools)
4. **Anchor CLI** - Install with: `cargo install --git https://github.com/coral-xyz/anchor anchor-cli --locked`

### Installation

1. Clone and install dependencies:
   ```bash
   git clone <your-repo>
   cd nft-raffle-dapp
   npm install
   cd frontend && npm install
   ```

2. Build the program:
   ```bash
   anchor build
   ```

3. Run tests:
   ```bash
   anchor test
   ```

### Local Development

1. **Start local validator:**
   ```bash
   solana-test-validator
   ```

2. **Deploy program:**
   ```bash
   anchor deploy
   ```

3. **Start frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

4. **Serve simple demo:**
   ```bash
   cd app
   python -m http.server 8000
   ```

### Configuration

- **Local**: `http://127.0.0.1:8899` (default)
- **Devnet**: Update `Anchor.toml` cluster setting
- **Mainnet**: Configure for production deployment

## 🎮 How to Use

### Creating a Raffle

1. Connect your Phantom wallet
2. Navigate to "Create Raffle"
3. Enter your NFT mint address
4. Set the end date and time
5. Confirm the transaction
6. Your NFT will be held in escrow until the raffle ends

### Entering a Raffle

1. Browse active raffles on the homepage
2. Click on a raffle to view details
3. Connect your wallet
4. Click "Enter Raffle" (free!)
5. Wait for the raffle to end

### Winner Selection

- After the end time, anyone can trigger winner selection
- Winner is chosen randomly using on-chain data
- NFT is automatically transferred to the winner
- All transactions are transparent on the blockchain

## 📊 Testing Strategy

The test suite covers the complete raffle lifecycle:

1. ✅ **Raffle Creation**: NFT transfer to vault, account initialization
2. ✅ **Participant Entry**: Multiple users entering, duplicate prevention
3. ✅ **Time Validation**: Entry prevention after end time
4. ✅ **Winner Selection**: Random selection, NFT transfer to winner
5. ✅ **Edge Cases**: No participants, already finalized raffles

```bash
# Run comprehensive tests
anchor test

# Test specific scenarios
anchor test --skip-deploy
```

## 🕵️ Troubleshooting

### Common Issues

1. **"Program not deployed"**
   - Run `anchor deploy` first
   - Check your Anchor.toml configuration

2. **"Insufficient funds"**
   - Airdrop SOL: `solana airdrop 5`
   - For devnet: `solana airdrop 5 --url devnet`

3. **"Connection refused"**
   - Start local validator: `solana-test-validator`
   - Check RPC endpoint in configuration

4. **"NFT transfer failed"**
   - Ensure you own the NFT
   - Check token account associations
   - Verify NFT mint address

5. **Frontend wallet issues**
   - Install Phantom wallet
   - Switch to correct network (Devnet/Mainnet)
   - Clear browser cache if needed

### Development Tips

- Use `solana logs` to debug transactions
- Check program logs with `anchor test --skip-deploy`
- Verify account data with `solana account <address>`
- Use Solana Explorer for transaction details

## 🚀 Deployment Guide

### Devnet Deployment

1. **Configure for Devnet:**
   ```bash
   solana config set --url devnet
   anchor build
   anchor deploy
   ```

2. **Update frontend:**
   - Change network to Devnet in App.tsx
   - Deploy frontend to Vercel/Netlify

3. **Test with real users:**
   - Share devnet link
   - Airdrop devnet SOL to users
   - Create test NFTs for raffles

### Mainnet Deployment

1. **Security checklist:**
   - Audit smart contract code
   - Test all edge cases thoroughly
   - Verify randomness implementation
   - Check for reentrancy issues

2. **Deploy process:**
   ```bash
   solana config set --url mainnet-beta
   anchor build --verifiable
   anchor deploy
   ```

3. **Frontend production:**
   - Update network to Mainnet
   - Configure production RPC endpoint
   - Set up monitoring and analytics

## 🌐 Go-to-Market Strategy

### Phase 1: Freemium Launch
- ✅ Free to use for all users
- ✅ Target small NFT projects
- ✅ Build case studies and testimonials

### Phase 2: Community Building
- 📞 Reach out to NFT project founders on Twitter
- 🎁 Offer free raffle setup service
- 📊 Track engagement and user feedback

### Phase 3: Feature Expansion
- 💰 Paid entry raffles
- 🏆 Multiple prize raffles
- 🔐 Token-gated entry requirements
- 📈 Advanced analytics dashboard

### Target Users

1. **NFT Project Founders**: Use for community engagement
2. **NFT Collectors**: Enter raffles for rare pieces
3. **Community Managers**: Organize transparent giveaways
4. **Content Creators**: Raffle NFTs to followers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and add tests
4. Ensure all tests pass: `anchor test`
5. Submit a pull request

### Development Guidelines

- Follow Rust naming conventions
- Add comprehensive tests for new features
- Update documentation for API changes
- Use conventional commit messages

## 📜 License

MIT License - see [LICENSE](LICENSE) file for details.

---

## 🎆 What's Next?

This V1 implementation provides the foundation for a transparent NFT raffle platform. Future enhancements could include:

- ✨ **Multi-prize raffles**: Support for multiple NFTs per raffle
- 💳 **Paid entries**: SOL or token-based entry fees
- 🔐 **Token gating**: Require specific tokens for entry
- 📈 **Analytics**: Detailed raffle statistics and history
- 🎨 **Custom UI**: Branded raffle pages for projects
- 🤖 **Discord integration**: Bot for raffle notifications

**Ready to revolutionize NFT giveaways with provably fair, transparent raffles!** 🎩✨