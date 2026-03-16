// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @dev Minimal ERC721 interface for transferring NFTs
 */
interface IERC721 {
    function transferFrom(address from, address to, uint256 tokenId) external;
    function safeTransferFrom(address from, address to, uint256 tokenId) external;
}

/**
 * @dev Interface for any contract that wants to support safeTransfers
 * from ERC721 asset contracts.
 */
interface IERC721Receiver {
    function onERC721Received(
        address operator,
        address from,
        uint256 tokenId,
        bytes calldata data
    ) external returns (bytes4);
}

/**
 * @title JunkyardVault
 * @dev A vault where users can send unwanted NFTs. The original sender has a 48-hour
 * grace period to reclaim their NFT. After 48 hours, the NFT becomes publicly claimable
 * by anyone.
 */
contract JunkyardVault is IERC721Receiver {
    struct DepositInfo {
        address sender;
        uint256 timestamp;
    }

    // Mapping from NFT Contract Address => Token ID => DepositInfo
    mapping(address => mapping(uint256 => DepositInfo)) public deposits;

    uint256 public constant GRACE_PERIOD = 48 hours;

    event NFTDeposited(address indexed contractAddress, uint256 indexed tokenId, address indexed sender, uint256 timestamp);
    event NFTReclaimed(address indexed contractAddress, uint256 indexed tokenId, address indexed sender);
    event NFTClaimed(address indexed contractAddress, uint256 indexed tokenId, address indexed claimer);

    /**
     * @dev Deposits an NFT into the Junkyard.
     * The caller must have approved this contract to transfer the NFT.
     * @param contractAddress The address of the ERC721 contract.
     * @param tokenId The ID of the token being deposited.
     */
    function depositNFT(address contractAddress, uint256 tokenId) external {
        // Transfer the NFT from the sender to this contract
        IERC721(contractAddress).transferFrom(msg.sender, address(this), tokenId);

        // Record the deposit details
        deposits[contractAddress][tokenId] = DepositInfo({
            sender: msg.sender,
            timestamp: block.timestamp
        });

        emit NFTDeposited(contractAddress, tokenId, msg.sender, block.timestamp);
    }

    /**
     * @dev Allows the original sender to reclaim their NFT within the 48-hour grace period.
     * @param contractAddress The address of the ERC721 contract.
     * @param tokenId The ID of the token being reclaimed.
     */
    function reclaimNFT(address contractAddress, uint256 tokenId) external {
        DepositInfo memory info = deposits[contractAddress][tokenId];
        
        require(info.sender != address(0), "Junkyard: NFT not in vault");
        require(info.sender == msg.sender, "Junkyard: Not the original sender");
        require(block.timestamp <= info.timestamp + GRACE_PERIOD, "Junkyard: Grace period expired");

        // Clear the record before transferring to prevent reentrancy attacks
        delete deposits[contractAddress][tokenId];

        // Transfer the NFT back to the original sender
        IERC721(contractAddress).transferFrom(address(this), msg.sender, tokenId);

        emit NFTReclaimed(contractAddress, tokenId, msg.sender);
    }

    /**
     * @dev Allows anyone to claim an NFT after the 48-hour grace period has expired.
     * @param contractAddress The address of the ERC721 contract.
     * @param tokenId The ID of the token being claimed.
     */
    function claimExpiredNFT(address contractAddress, uint256 tokenId) external {
        DepositInfo memory info = deposits[contractAddress][tokenId];
        
        require(info.sender != address(0), "Junkyard: NFT not in vault");
        require(block.timestamp > info.timestamp + GRACE_PERIOD, "Junkyard: Grace period has not expired yet");

        // Clear the record before transferring to prevent reentrancy attacks
        delete deposits[contractAddress][tokenId];

        // Transfer the NFT to the new claimer
        IERC721(contractAddress).transferFrom(address(this), msg.sender, tokenId);

        emit NFTClaimed(contractAddress, tokenId, msg.sender);
    }

    /**
     * @dev Required to receive safeTransferFrom calls from ERC721 contracts.
     */
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure override returns (bytes4) {
        return this.onERC721Received.selector;
    }
}
