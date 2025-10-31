require("@nomicfoundation/hardhat-toolbox");
require("dotenv/config");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    hardhat: {
      chainId: 31337,
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
    blockdag: {
      url: process.env.BLOCKDAG_RPC_URL || "https://rpc.blockdag.network",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: parseInt(process.env.BLOCKDAG_CHAIN_ID || "1"), // Update with actual BlockDAG chain ID
    },
    // Add testnet configuration
    blockdagTestnet: {
      url: process.env.BLOCKDAG_TESTNET_RPC_URL || "https://testnet-rpc.blockdag.network",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: parseInt(process.env.BLOCKDAG_TESTNET_CHAIN_ID || "2"), // Update with actual testnet chain ID
    },
  },
  etherscan: {
    apiKey: {
      blockdag: process.env.BLOCKDAG_API_KEY || "",
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
  mocha: {
    timeout: 40000,
  },
};
