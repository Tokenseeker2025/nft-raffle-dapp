const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("NFTRaffle", function () {
  let nftRaffle;
  let mockNFT;
  let owner;
  let participant1;
  let participant2;
  let participant3;
  
  const ONE_HOUR = 3600;
  const ONE_DAY = 86400;
  
  beforeEach(async function () {
    // Get signers
    [owner, participant1, participant2, participant3] = await ethers.getSigners();
    
    // Deploy mock NFT contract
    const MockNFT = await ethers.getContractFactory("MockERC721");
    mockNFT = await MockNFT.deploy("TestNFT", "TNFT");
    await mockNFT.waitForDeployment();
    
    // Deploy NFTRaffle contract
    const NFTRaffle = await ethers.getContractFactory("NFTRaffle");
    nftRaffle = await NFTRaffle.deploy();
    await nftRaffle.waitForDeployment();
    
    // Mint NFT to owner
    await mockNFT.mint(owner.address, 1);
  });
  
  describe("Raffle Creation", function () {
    it("Should create a raffle successfully", async function () {
      const endTimestamp = (await time.latest()) + ONE_DAY;
      
      // Approve NFT transfer
      await mockNFT.approve(await nftRaffle.getAddress(), 1);
      
      // Create raffle
      await expect(nftRaffle.createRaffle(await mockNFT.getAddress(), 1, endTimestamp))
        .to.emit(nftRaffle, "RaffleCreated");
      
      // Verify raffle details
      const raffle = await nftRaffle.getRaffle(0);
      expect(raffle.authority).to.equal(owner.address);
      expect(raffle.nftContract).to.equal(await mockNFT.getAddress());
      expect(raffle.tokenId).to.equal(1);
      expect(raffle.endTimestamp).to.equal(endTimestamp);
    });
    
    it("Should fail with invalid end timestamp", async function () {
      const invalidTimestamp = (await time.latest()) + 30 * 60; // 30 minutes
      
      await mockNFT.approve(await nftRaffle.getAddress(), 1);
      
      await expect(
        nftRaffle.createRaffle(await mockNFT.getAddress(), 1, invalidTimestamp)
      ).to.be.revertedWithCustomError(nftRaffle, "InvalidEndTimestamp");
    });
    
    it("Should transfer NFT to contract", async function () {
      const endTimestamp = (await time.latest()) + ONE_DAY;
      
      await mockNFT.approve(await nftRaffle.getAddress(), 1);
      await nftRaffle.createRaffle(await mockNFT.getAddress(), 1, endTimestamp);
      
      // Verify NFT is now owned by contract
      expect(await mockNFT.ownerOf(1)).to.equal(await nftRaffle.getAddress());
    });
  });
  
  describe("Entering Raffles", function () {
    let raffleId;
    let endTimestamp;
    
    beforeEach(async function () {
      endTimestamp = (await time.latest()) + ONE_DAY;
      await mockNFT.approve(await nftRaffle.getAddress(), 1);
      await nftRaffle.createRaffle(await mockNFT.getAddress(), 1, endTimestamp);
      raffleId = 0;
    });
    
    it("Should allow participant to enter raffle", async function () {
      const entryFee = await nftRaffle.calculateEntryFee(0);
      
      await expect(nftRaffle.connect(participant1).enterRaffle(raffleId, { value: entryFee }))
        .to.emit(nftRaffle, "RaffleEntered")
        .withArgs(raffleId, participant1.address, entryFee);
      
      const raffle = await nftRaffle.getRaffle(raffleId);
      expect(raffle.participantCount).to.equal(1);
    });
    
    it("Should calculate progressive entry fees", async function () {
      const baseFee = ethers.parseEther("0.001");
      
      // First participant
      let fee = await nftRaffle.calculateEntryFee(0);
      expect(fee).to.equal(baseFee);
      
      // 10th participant
      fee = await nftRaffle.calculateEntryFee(10);
      expect(fee).to.equal(baseFee + ethers.parseEther("0.001"));
      
      // 50th participant
      fee = await nftRaffle.calculateEntryFee(50);
      expect(fee).to.equal(baseFee + ethers.parseEther("0.005"));
    });
    
    it("Should prevent duplicate entries", async function () {
      const entryFee = await nftRaffle.calculateEntryFee(0);
      
      await nftRaffle.connect(participant1).enterRaffle(raffleId, { value: entryFee });
      
      await expect(
        nftRaffle.connect(participant1).enterRaffle(raffleId, { value: entryFee })
      ).to.be.revertedWithCustomError(nftRaffle, "AlreadyEntered");
    });
    
    it("Should prevent entry after deadline", async function () {
      // Fast forward to after entry deadline (30 min before end)
      await time.increaseTo(endTimestamp - 1800 + 1);
      
      const entryFee = await nftRaffle.calculateEntryFee(0);
      
      await expect(
        nftRaffle.connect(participant1).enterRaffle(raffleId, { value: entryFee })
      ).to.be.revertedWithCustomError(nftRaffle, "EntryDeadlinePassed");
    });
    
    it("Should refund excess payment", async function () {
      const entryFee = await nftRaffle.calculateEntryFee(0);
      const excessPayment = entryFee + ethers.parseEther("0.1");
      
      const balanceBefore = await ethers.provider.getBalance(participant1.address);
      const tx = await nftRaffle.connect(participant1).enterRaffle(raffleId, { value: excessPayment });
      const receipt = await tx.wait();
      
      const gasCost = receipt.gasUsed * receipt.gasPrice;
      const balanceAfter = await ethers.provider.getBalance(participant1.address);
      
      // Should only pay entry fee + gas
      expect(balanceBefore - balanceAfter).to.be.closeTo(entryFee + gasCost, ethers.parseEther("0.0001"));
    });
  });
  
  describe("Winner Selection", function () {
    let raffleId;
    let endTimestamp;
    
    beforeEach(async function () {
      endTimestamp = (await time.latest()) + ONE_DAY;
      await mockNFT.approve(await nftRaffle.getAddress(), 1);
      await nftRaffle.createRaffle(await mockNFT.getAddress(), 1, endTimestamp);
      raffleId = 0;
      
      // Add participants
      for (let i = 0; i < 3; i++) {
        const signer = [participant1, participant2, participant3][i];
        const fee = await nftRaffle.calculateEntryFee(i);
        await nftRaffle.connect(signer).enterRaffle(raffleId, { value: fee });
      }
    });
    
    it("Should select winner after raffle ends", async function () {
      // Fast forward past end time
      await time.increaseTo(endTimestamp + 1);
      
      await expect(nftRaffle.selectWinner(raffleId))
        .to.emit(nftRaffle, "WinnerSelected");
      
      const raffle = await nftRaffle.getRaffle(raffleId);
      expect(raffle.isFinalized).to.be.true;
      expect(raffle.winner).to.not.equal(ethers.ZeroAddress);
    });
    
    it("Should transfer NFT to winner", async function () {
      await time.increaseTo(endTimestamp + 1);
      await nftRaffle.selectWinner(raffleId);
      
      const raffle = await nftRaffle.getRaffle(raffleId);
      const winner = raffle.winner;
      
      expect(await mockNFT.ownerOf(1)).to.equal(winner);
    });
    
    it("Should fail if raffle not ended", async function () {
      await expect(nftRaffle.selectWinner(raffleId))
        .to.be.revertedWithCustomError(nftRaffle, "RaffleNotEnded");
    });
    
    it("Should fail if no participants", async function () {
      // Create new raffle with no participants
      endTimestamp = (await time.latest()) + ONE_DAY;
      await mockNFT.mint(owner.address, 2);
      await mockNFT.approve(await nftRaffle.getAddress(), 2);
      await nftRaffle.createRaffle(await mockNFT.getAddress(), 2, endTimestamp);
      
      await time.increaseTo(endTimestamp + 1);
      
      await expect(nftRaffle.selectWinner(1))
        .to.be.revertedWithCustomError(nftRaffle, "NoParticipants");
    });
  });
  
  describe("Fee Withdrawal", function () {
    let raffleId;
    let endTimestamp;
    let totalFees;
    
    beforeEach(async function () {
      endTimestamp = (await time.latest()) + ONE_DAY;
      await mockNFT.approve(await nftRaffle.getAddress(), 1);
      await nftRaffle.createRaffle(await mockNFT.getAddress(), 1, endTimestamp);
      raffleId = 0;
      
      // Add participants
      totalFees = 0n;
      for (let i = 0; i < 3; i++) {
        const signer = [participant1, participant2, participant3][i];
        const fee = await nftRaffle.calculateEntryFee(i);
        totalFees += fee;
        await nftRaffle.connect(signer).enterRaffle(raffleId, { value: fee });
      }
      
      // Select winner
      await time.increaseTo(endTimestamp + 1);
      await nftRaffle.selectWinner(raffleId);
    });
    
    it("Should allow authority to withdraw fees", async function () {
      const balanceBefore = await ethers.provider.getBalance(owner.address);
      
      const tx = await nftRaffle.withdrawFees(raffleId);
      const receipt = await tx.wait();
      const gasCost = receipt.gasUsed * receipt.gasPrice;
      
      const balanceAfter = await ethers.provider.getBalance(owner.address);
      
      expect(balanceAfter).to.equal(balanceBefore + totalFees - gasCost);
    });
    
    it("Should fail if not authority", async function () {
      await expect(
        nftRaffle.connect(participant1).withdrawFees(raffleId)
      ).to.be.revertedWithCustomError(nftRaffle, "UnauthorizedWithdrawal");
    });
    
    it("Should fail if raffle not finalized", async function () {
      // Create new raffle
      endTimestamp = (await time.latest()) + ONE_DAY;
      await mockNFT.mint(owner.address, 2);
      await mockNFT.approve(await nftRaffle.getAddress(), 2);
      await nftRaffle.createRaffle(await mockNFT.getAddress(), 2, endTimestamp);
      
      await expect(nftRaffle.withdrawFees(1))
        .to.be.revertedWithCustomError(nftRaffle, "RaffleNotFinalized");
    });
  });
  
  describe("Raffle Cancellation", function () {
    let raffleId;
    let endTimestamp;
    
    beforeEach(async function () {
      endTimestamp = (await time.latest()) + ONE_DAY;
      await mockNFT.approve(await nftRaffle.getAddress(), 1);
      await nftRaffle.createRaffle(await mockNFT.getAddress(), 1, endTimestamp);
      raffleId = 0;
    });
    
    it("Should allow authority to cancel raffle", async function () {
      await expect(nftRaffle.cancelRaffle(raffleId))
        .to.emit(nftRaffle, "RaffleCancelled")
        .withArgs(raffleId);
      
      const raffle = await nftRaffle.getRaffle(raffleId);
      expect(raffle.isFinalized).to.be.true;
    });
    
    it("Should return NFT to authority on cancellation", async function () {
      await nftRaffle.cancelRaffle(raffleId);
      
      expect(await mockNFT.ownerOf(1)).to.equal(owner.address);
    });
    
    it("Should allow participants to claim refunds", async function () {
      const entryFee = await nftRaffle.calculateEntryFee(0);
      await nftRaffle.connect(participant1).enterRaffle(raffleId, { value: entryFee });
      
      await nftRaffle.cancelRaffle(raffleId);
      
      const balanceBefore = await ethers.provider.getBalance(participant1.address);
      const tx = await nftRaffle.connect(participant1).claimRefund(raffleId);
      const receipt = await tx.wait();
      const gasCost = receipt.gasUsed * receipt.gasPrice;
      
      const balanceAfter = await ethers.provider.getBalance(participant1.address);
      
      expect(balanceAfter).to.equal(balanceBefore + entryFee - gasCost);
    });
  });
});
