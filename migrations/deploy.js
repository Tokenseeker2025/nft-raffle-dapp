const anchor = require('@coral-xyz/anchor');

module.exports = async function (provider) {
  // Configure client to use the provider.
  anchor.setProvider(provider);

  // Add your deploy script here.
  console.log('Deploying NFT Raffle program...');
  
  const program = anchor.workspace.NftRaffle;
  console.log('Program ID:', program.programId.toString());
  
  console.log('NFT Raffle program deployed successfully!');
};