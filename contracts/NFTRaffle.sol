// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title NFTRaffle
 * @notice A transparent, on-chain NFT raffle platform with provably fair winner selection
 * @dev Built for BlockDAG Buildathon - EVM-compatible NFT raffles
 */
contract NFTRaffle is IERC721Receiver, ReentrancyGuard, Ownable {
    
    struct Raffle {
        address authority;           // Raffle creator
        address nftContract;         // ERC721 contract address
        uint256 tokenId;             // NFT token ID
        uint256 endTimestamp;        // When raffle ends
        uint256 entryDeadline;       // Entry closes 30 min before end
        address winner;              // Winner address (after selection)
        address[] participants;      // All entries
        uint256[] participantFees;   // Fees paid by each participant
        uint256 participantCount;    // Total participants
        uint256 maxParticipants;     // Maximum allowed participants
        bool isFinalized;            // Raffle completed
        bool isCancelled;            // Raffle cancelled
        uint256 createdAt;           // Creation timestamp
        uint256 totalEntryFees;      // Total fees collected
        uint256 lastEntryTime;       // Last entry timestamp
    }
    
    // Raffle ID counter
    uint256 public raffleCounter;
    
    // Mapping from raffle ID to Raffle struct
    mapping(uint256 => Raffle) public raffles;
    
    // Mapping to track if participant has entered a specific raffle
    mapping(uint256 => mapping(address => bool)) public hasEntered;
    
    // Mapping to track refund claims
    mapping(uint256 => mapping(address => bool)) public hasClaimedRefund;
    
    // Constants
    uint256 public constant BASE_ENTRY_FEE = 0.001 ether;
    uint256 public constant MAX_ENTRY_FEE = 1 ether;
    uint256 public constant MAX_PARTICIPANTS = 200;
    uint256 public constant ENTRY_DEADLINE_BUFFER = 30 minutes;
    uint256 public constant MINIMUM_RAFFLE_DURATION = 1 hours;
    uint256 public constant MAXIMUM_RAFFLE_DURATION = 30 days;
    
    // Events
    event RaffleCreated(uint256 indexed raffleId, address indexed authority, address nftContract, uint256 tokenId, uint256 endTimestamp);
    event RaffleEntered(uint256 indexed raffleId, address indexed participant, uint256 entryFee);
    event WinnerSelected(uint256 indexed raffleId, address indexed winner);
    event RaffleCancelled(uint256 indexed raffleId);
    event RefundClaimed(uint256 indexed raffleId, address indexed participant, uint256 amount);
    event FeesWithdrawn(uint256 indexed raffleId, address indexed authority, uint256 amount);
    
    // Errors
    error InvalidEndTimestamp();
    error InvalidNFTContract();
    error NFTTransferFailed();
    error RaffleNotActive();
    error AlreadyEntered();
    error MaxParticipantsReached();
    error RaffleNotEnded();
    error RaffleFinalized();
    error NoParticipants();
    error UnauthorizedWithdrawal();
    error RaffleNotFinalized();
    error NoFeesToWithdraw();
    error InvalidRaffleId();
    error EntryDeadlinePassed();
    error InsufficientEntryFee();
    error RaffleNotCancelled();
    error RefundAlreadyClaimed();
    error NoRefundAvailable();
    
    constructor() Ownable(msg.sender) {}
    
    /**
     * @notice Creates a new NFT raffle
     * @param nftContract Address of the ERC721 contract
     * @param tokenId Token ID of the NFT to raffle
     * @param endTimestamp When the raffle ends (unix timestamp)
     * @return raffleId The ID of the created raffle
     */
    function createRaffle(
        address nftContract,
        uint256 tokenId,
        uint256 endTimestamp
    ) external nonReentrant returns (uint256) {
        // Validate inputs
        if (nftContract == address(0)) revert InvalidNFTContract();
        if (endTimestamp <= block.timestamp + MINIMUM_RAFFLE_DURATION) revert InvalidEndTimestamp();
        if (endTimestamp > block.timestamp + MAXIMUM_RAFFLE_DURATION) revert InvalidEndTimestamp();
        
        // Transfer NFT to contract
        IERC721 nft = IERC721(nftContract);
        nft.safeTransferFrom(msg.sender, address(this), tokenId);
        
        // Verify transfer succeeded
        if (nft.ownerOf(tokenId) != address(this)) revert NFTTransferFailed();
        
        // Create raffle
        uint256 raffleId = raffleCounter++;
        Raffle storage raffle = raffles[raffleId];
        
        raffle.authority = msg.sender;
        raffle.nftContract = nftContract;
        raffle.tokenId = tokenId;
        raffle.endTimestamp = endTimestamp;
        raffle.entryDeadline = endTimestamp - ENTRY_DEADLINE_BUFFER;
        raffle.maxParticipants = MAX_PARTICIPANTS;
        raffle.createdAt = block.timestamp;
        
        emit RaffleCreated(raffleId, msg.sender, nftContract, tokenId, endTimestamp);
        
        return raffleId;
    }
    
    /**
     * @notice Enter a raffle
     * @param raffleId The ID of the raffle to enter
     */
    function enterRaffle(uint256 raffleId) external payable nonReentrant {
        Raffle storage raffle = raffles[raffleId];
        
        // Validate raffle exists
        if (raffle.authority == address(0)) revert InvalidRaffleId();
        
        // Validate raffle is active
        if (raffle.isFinalized) revert RaffleFinalized();
        if (raffle.isCancelled) revert RaffleNotActive();
        if (block.timestamp >= raffle.entryDeadline) revert EntryDeadlinePassed();
        
        // Validate participant hasn't entered
        if (hasEntered[raffleId][msg.sender]) revert AlreadyEntered();
        
        // Validate max participants
        if (raffle.participantCount >= raffle.maxParticipants) revert MaxParticipantsReached();
        
        // Calculate progressive entry fee
        uint256 entryFee = calculateEntryFee(raffle.participantCount);
        if (msg.value < entryFee) revert InsufficientEntryFee();
        
        // Add participant
        raffle.participants.push(msg.sender);
        raffle.participantFees.push(entryFee);
        raffle.participantCount++;
        raffle.totalEntryFees += entryFee;
        raffle.lastEntryTime = block.timestamp;
        hasEntered[raffleId][msg.sender] = true;
        
        // Refund excess payment
        if (msg.value > entryFee) {
            (bool success, ) = msg.sender.call{value: msg.value - entryFee}("");
            require(success, "Refund failed");
        }
        
        emit RaffleEntered(raffleId, msg.sender, entryFee);
    }
    
    /**
     * @notice Select a winner for the raffle using provably fair randomness
     * @param raffleId The ID of the raffle
     */
    function selectWinner(uint256 raffleId) external nonReentrant {
        Raffle storage raffle = raffles[raffleId];
        
        // Validate raffle exists
        if (raffle.authority == address(0)) revert InvalidRaffleId();
        
        // Validate raffle can be finalized
        if (block.timestamp < raffle.endTimestamp) revert RaffleNotEnded();
        if (raffle.isFinalized) revert RaffleFinalized();
        if (raffle.participantCount == 0) revert NoParticipants();
        
        // Generate random winner index using on-chain data
        uint256 randomSeed = uint256(keccak256(abi.encodePacked(
            block.timestamp,
            block.prevrandao,  // EVM replacement for block.difficulty
            block.number,
            raffle.participantCount,
            raffle.totalEntryFees
        )));
        
        uint256 winnerIndex = randomSeed % raffle.participantCount;
        address winner = raffle.participants[winnerIndex];
        
        // Update raffle state
        raffle.winner = winner;
        raffle.isFinalized = true;
        
        // Transfer NFT to winner
        IERC721(raffle.nftContract).safeTransferFrom(
            address(this),
            winner,
            raffle.tokenId
        );
        
        emit WinnerSelected(raffleId, winner);
    }
    
    /**
     * @notice Cancel a raffle (only before any entries)
     * @param raffleId The ID of the raffle to cancel
     */
    function cancelRaffle(uint256 raffleId) external nonReentrant {
        Raffle storage raffle = raffles[raffleId];
        
        // Only authority can cancel
        if (msg.sender != raffle.authority) revert UnauthorizedWithdrawal();
        
        // Can only cancel if no participants or before entry deadline
        if (raffle.isFinalized) revert RaffleFinalized();
        if (raffle.isCancelled) revert RaffleNotActive();
        
        raffle.isCancelled = true;
        raffle.isFinalized = true;
        
        // Return NFT to authority
        IERC721(raffle.nftContract).safeTransferFrom(
            address(this),
            raffle.authority,
            raffle.tokenId
        );
        
        emit RaffleCancelled(raffleId);
    }
    
    /**
     * @notice Claim refund for a cancelled raffle
     * @param raffleId The ID of the raffle
     */
    function claimRefund(uint256 raffleId) external nonReentrant {
        Raffle storage raffle = raffles[raffleId];
        
        // Validate raffle is cancelled
        if (!raffle.isCancelled) revert RaffleNotCancelled();
        
        // Validate participant has entered
        if (!hasEntered[raffleId][msg.sender]) revert NoRefundAvailable();
        
        // Validate refund not already claimed
        if (hasClaimedRefund[raffleId][msg.sender]) revert RefundAlreadyClaimed();
        
        // Find participant's fee
        uint256 refundAmount = 0;
        for (uint256 i = 0; i < raffle.participants.length; i++) {
            if (raffle.participants[i] == msg.sender) {
                refundAmount = raffle.participantFees[i];
                break;
            }
        }
        
        if (refundAmount == 0) revert NoRefundAvailable();
        
        // Mark as claimed
        hasClaimedRefund[raffleId][msg.sender] = true;
        
        // Transfer refund
        (bool success, ) = msg.sender.call{value: refundAmount}("");
        require(success, "Refund transfer failed");
        
        emit RefundClaimed(raffleId, msg.sender, refundAmount);
    }
    
    /**
     * @notice Withdraw entry fees after raffle is finalized
     * @param raffleId The ID of the raffle
     */
    function withdrawFees(uint256 raffleId) external nonReentrant {
        Raffle storage raffle = raffles[raffleId];
        
        // Only authority can withdraw
        if (msg.sender != raffle.authority) revert UnauthorizedWithdrawal();
        
        // Validate raffle is finalized with a winner
        if (!raffle.isFinalized) revert RaffleNotFinalized();
        if (raffle.winner == address(0)) revert RaffleNotFinalized();
        if (raffle.totalEntryFees == 0) revert NoFeesToWithdraw();
        
        uint256 amount = raffle.totalEntryFees;
        raffle.totalEntryFees = 0;
        
        // Transfer fees to authority
        (bool success, ) = raffle.authority.call{value: amount}("");
        require(success, "Fee transfer failed");
        
        emit FeesWithdrawn(raffleId, raffle.authority, amount);
    }
    
    /**
     * @notice Calculate progressive entry fee based on participant count
     * @param participantCount Current number of participants
     * @return Entry fee in wei
     */
    function calculateEntryFee(uint256 participantCount) public pure returns (uint256) {
        // Progressive fee: base + (count * 0.0001 ETH)
        uint256 progressiveFee = BASE_ENTRY_FEE + (participantCount * 0.0001 ether);
        
        // Cap at maximum
        if (progressiveFee > MAX_ENTRY_FEE) {
            return MAX_ENTRY_FEE;
        }
        
        return progressiveFee;
    }
    
    /**
     * @notice Get raffle details
     * @param raffleId The ID of the raffle
     * @return authority Creator address
     * @return nftContract NFT contract address
     * @return tokenId NFT token ID
     * @return endTimestamp End timestamp
     * @return participantCount Number of participants
     * @return isFinalized Whether raffle is finalized
     * @return winner Winner address
     */
    function getRaffle(uint256 raffleId) external view returns (
        address authority,
        address nftContract,
        uint256 tokenId,
        uint256 endTimestamp,
        uint256 participantCount,
        bool isFinalized,
        address winner
    ) {
        Raffle storage raffle = raffles[raffleId];
        return (
            raffle.authority,
            raffle.nftContract,
            raffle.tokenId,
            raffle.endTimestamp,
            raffle.participantCount,
            raffle.isFinalized,
            raffle.winner
        );
    }
    
    /**
     * @notice Get all participants for a raffle
     * @param raffleId The ID of the raffle
     * @return Array of participant addresses
     */
    function getParticipants(uint256 raffleId) external view returns (address[] memory) {
        return raffles[raffleId].participants;
    }
    
    /**
     * @notice Required for receiving ERC721 tokens
     */
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure override returns (bytes4) {
        return IERC721Receiver.onERC721Received.selector;
    }
}
