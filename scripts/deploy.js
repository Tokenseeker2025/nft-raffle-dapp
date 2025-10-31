const hre = require("hardhat");

async function main() {
  console.log("Deploying NFTRaffle contract to", hre.network.name);
  
  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  
  // Get account balance
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");
  
  // Deploy NFTRaffle contract
  const NFTRaffle = await hre.ethers.getContractFactory("NFTRaffle");
  console.log("Deploying NFTRaffle...");
  
  const nftRaffle = await NFTRaffle.deploy();
  await nftRaffle.waitForDeployment();
  
  const address = await nftRaffle.getAddress();
  console.log("NFTRaffle deployed to:", address);
  
  // Log deployment info
  console.log("\n=== Deployment Summary ===");
  console.log("Network:", hre.network.name);
  console.log("Contract Address:", address);
  console.log("Deployer:", deployer.address);
  console.log("Block Number:", await hre.ethers.provider.getBlockNumber());
  
  // Save deployment info to file
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    contractAddress: address,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber(),
  };
  
  fs.writeFileSync(
    `deployment-${hre.network.name}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("\nDeployment info saved to deployment-" + hre.network.name + ".json");
  
  // Wait for block confirmations on live networks
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\nWaiting for block confirmations...");
    await nftRaffle.deploymentTransaction().wait(6);
    console.log("Confirmed!");
    
    // Verify contract on explorer if API key is available
    if (process.env.BLOCKDAG_API_KEY) {
      console.log("\nVerifying contract on block explorer...");
      try {
        await hre.run("verify:verify", {
          address: address,
          constructorArguments: [],
        });
        console.log("Contract verified!");
      } catch (error) {
        console.log("Verification failed:", error.message);
      }
    }
  }
  
  console.log("\n=== Setup Instructions ===");
  console.log("1. Update frontend with contract address:", address);
  console.log("2. Ensure you have NFTs to create raffles");
  console.log("3. Test creating a raffle on the network");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
