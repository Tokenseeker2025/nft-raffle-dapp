# NFT Raffle DApp 🎫

> **BlockDAG Buildathon Submission** - A decentralized innovation for the BlockDAG ecosystem

A transparent, on-chain NFT raffle platform built for EVM-compatible chains using Solidity and Hardhat. Create provably fair raffles for your NFTs with automatic winner selection and prize distribution.

**Built by:** [@DeFiAuditCCIE](https://twitter.com/DeFiAuditCCIE)

## 🎯 Features

### For Hosts:
- ✅ Create a raffle for any ERC-721 NFT
- ✅ Set specific end times for raffles
- ✅ Secure NFT escrow in smart contract
- ✅ Withdraw entry fees after completion
- ✅ Cancel raffles and return NFTs

### For Participants:
- ✅ View all active raffles
- ✅ Enter raffles with progressive entry fees
- ✅ One entry per wallet
- ✅ Claim refunds on cancelled raffles

### System Features:
- ✅ Provably fair on-chain randomness
- ✅ Progressive fee structure (anti-spam)
- ✅ Automatic NFT transfer to winner
- ✅ Transparent raffle lifecycle
- ✅ EVM-compatible (BlockDAG, Ethereum, Polygon, etc.)

## 🏗️ Project Structure

```
nft-raffle-dapp/
├── hardhat.config.js        # Hardhat configuration
├── package.json             # Node.js dependencies
├── .env.example             # Environment variables template
├── contracts/
│   ├── NFTRaffle.sol       # Main raffle smart contract
│   └── MockERC721.sol      # Test NFT contract
├── scripts/
│   └── deploy.js           # Deployment script
├── test/
│   └── NFTRaffle.test.js   # Contract tests
└── frontend/               # React frontend application
    ├── src/
    │   ├── components/
    │   │   ├── HomePage.tsx
    │   │   ├── CreateRafflePage.tsx
    │   │   ├── RaffleDetailPage.tsx
    │   │   └── Header.tsx
    │   ├── App.tsx
    │   └── main.tsx
    ├── package.json
    └── vite.config.ts
```

## 🔧 Smart Contract Architecture

### Core Functions

1. **`createRaffle(nftContract, tokenId, endTimestamp)`**
   - Creates new raffle and escrows NFT
   - Validates timing and NFT ownership
   - Emits RaffleCreated event

2. **`enterRaffle(raffleId)`**
   - Validates raffle is active
   - Prevents duplicate entries
   - Collects progressive entry fee
   - Emits RaffleEntered event

3. **`selectWinner(raffleId)`**
   - Called after raffle ends
   - Uses on-chain randomness (block.prevrandao)
   - Transfers NFT to winner
   - Emits WinnerSelected event

4. **`withdrawFees(raffleId)`**
   - Authority withdraws entry fees
   - Only after winner selection
   - Emits FeesWithdrawn event

5. **`cancelRaffle(raffleId)`**
   - Authority can cancel raffle
   - Returns NFT to creator
   - Allows participant refunds

6. **`claimRefund(raffleId)`**
   - Participants claim refunds on cancelled raffles
   - Prevents double claiming
   - Emits RefundClaimed event

### Raffle Structure

```solidity
struct Raffle {
    address authority;           // Raffle creator
    address nftContract;         // ERC721 contract
    uint256 tokenId;             // NFT token ID
    uint256 endTimestamp;        // When raffle ends
    uint256 entryDeadline;       // Entry closes 30 min before
    address winner;              // Winner address
    address[] participants;      // All entries
    uint256[] participantFees;   // Fees paid
    uint256 participantCount;    // Total participants
    uint256 maxParticipants;     // Max allowed (200)
    bool isFinalized;            // Completed
    bool isCancelled;            // Cancelled status
    uint256 createdAt;           // Creation time
    uint256 totalEntryFees;      // Total collected
}
```

## 🚀 Quick Start

### Prerequisites

1. **Node.js** (v16+) - [Download here](https://nodejs.org/)
2. **MetaMask** - [Install extension](https://metamask.io/)
3. **Git** - [Install here](https://git-scm.com/)

### Installation

1. Clone and install dependencies:
   ```bash
   git clone https://github.com/YOUR_USERNAME/nft-raffle-dapp.git
   cd nft-raffle-dapp
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your private key and RPC URLs
   ```

3. Compile contracts:
   ```bash
   npm run compile
   ```

4. Run tests:
   ```bash
   npm test
   ```

### Local Development

1. **Start local Hardhat node:**
   ```bash
   npm run node
   ```

2. **Deploy contracts (in new terminal):**
   ```bash
   npm run deploy:local
   ```

3. **Start frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Connect MetaMask to localhost:**
   - Network: Localhost 8545
   - Chain ID: 31337
   - RPC: http://127.0.0.1:8545

### BlockDAG Deployment

1. **Configure BlockDAG network:**
   Update `.env` with BlockDAG RPC URL and chain ID

2. **Deploy to BlockDAG:**
   ```bash
   npm run deploy:blockdag
   ```

3. **Update frontend:**
   Update contract address in frontend configuration

## 🎮 How to Use

### Creating a Raffle

1. Connect your MetaMask wallet
2. Navigate to "Create Raffle"
3. Enter NFT contract address and token ID
4. Approve NFT transfer
5. Set the end date and time
6. Confirm the transaction
7. Your NFT will be held in the contract until the raffle ends

### Entering a Raffle

1. Browse active raffles on the homepage
2. Click on a raffle to view details
3. Connect your MetaMask wallet
4. Click "Enter Raffle" and pay the entry fee
5. Confirm transaction
6. Wait for the raffle to end

### Winner Selection

- After the end time, anyone can trigger winner selection
- Winner is chosen randomly using on-chain data (block.prevrandao)
- NFT is automatically transferred to the winner
- All transactions are transparent on the blockchain

### Entry Fee Structure

- **Base Fee:** 0.001 ETH
- **Progressive:** Increases by 0.0001 ETH per participant
- **Maximum:** 1 ETH
- **Example:** 1st entry = 0.001 ETH, 10th entry = 0.002 ETH, 50th entry = 0.006 ETH

## 📊 Testing Strategy

The test suite covers the complete raffle lifecycle:

1. ✅ **Raffle Creation**: NFT transfer to contract, validation
2. ✅ **Participant Entry**: Multiple users entering, duplicate prevention
3. ✅ **Time Validation**: Entry prevention after deadline
4. ✅ **Winner Selection**: Random selection, NFT transfer to winner
5. ✅ **Fee Withdrawal**: Authority withdrawal after completion
6. ✅ **Cancellation**: Raffle cancellation and refunds
7. ✅ **Edge Cases**: No participants, already finalized raffles

```bash
# Run comprehensive tests
npm test

# Run with gas reporting
REPORT_GAS=true npm test

# Run specific test file
npx hardhat test test/NFTRaffle.test.js
```

## 🕵️ Troubleshooting

### Common Issues

1. **"Contract not deployed"**
   - Run `npm run compile` then `npm run deploy:local`
   - Check hardhat.config.js network settings

2. **"Insufficient funds"**
   - Ensure wallet has enough ETH for gas + entry fees
   - On local network, use Hardhat's default accounts

3. **"Connection refused"**
   - Start local node: `npm run node`
   - Check RPC endpoint in MetaMask

4. **"NFT transfer failed"**
   - Ensure you own the NFT
   - Approve contract to transfer NFT
   - Verify NFT contract address and token ID

5. **MetaMask issues:**
   - Install MetaMask extension
   - Switch to correct network
   - Reset account if nonce issues occur

### Development Tips

- Use Hardhat console for debugging
- Check contract events in transaction receipts
- Verify contract state with getter functions
- Use Hardhat Network for fast local testing

## 🚀 Deployment Guide

### BlockDAG Testnet Deployment

1. **Get BlockDAG testnet tokens:**
   - Visit BlockDAG faucet
   - Add testnet to MetaMask

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Add your private key and BlockDAG RPC URL
   ```

3. **Deploy:**
   ```bash
   npm run compile
   npm run deploy:blockdag
   ```

### BlockDAG Mainnet Deployment

1. **Security checklist:**
   - Audit smart contract code
   - Test all edge cases on testnet
   - Verify randomness is secure
   - Check for reentrancy protection

2. **Deploy process:**
   ```bash
   npm run compile
   npm run deploy:blockdag
   ```

3. **Verify contract:**
   - Contract will auto-verify if BLOCKDAG_API_KEY is set
   - Manual verification on BlockDAG explorer

4. **Frontend setup:**
   - Update contract address in frontend
   - Configure BlockDAG network
   - Deploy frontend to Vercel/Netlify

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
4. Ensure all tests pass: `npm test`
5. Submit a pull request

### Development Guidelines

- Follow Solidity best practices
- Add comprehensive tests for new features
- Update documentation for API changes
- Use conventional commit messages

## 📜 License

MIT License - see [LICENSE](LICENSE) file for details.

---

## 🎆 What's Next?

This V1 implementation provides the foundation for a transparent NFT raffle platform. Future enhancements could include:

- ✨ **Multi-prize raffles**: Support for multiple NFTs per raffle
- \ud83d\udd12 **Token gating**: Require specific tokens for entry
- \ud83d\udcc8 **Analytics**: Detailed raffle statistics and history
- \ud83c\udfa8 **Custom UI**: Branded raffle pages for projects
- \ud83e\udd16 **Discord integration**: Bot for raffle notifications
- \ud83c\udf10 **Cross-chain**: Deploy on multiple EVM chains

**Ready to revolutionize NFT giveaways on BlockDAG with provably fair, transparent raffles!** \ud83c\udfab\u2728
