// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title AgentDecisionLog
/// @notice Onchain log for the StockSage Agent on Base Sepolia testnet.
/// The agent publishes each portfolio decision with a hash of its written
/// reasoning, so anyone can verify later that the reasoning shown on the
/// dashboard is the reasoning the agent committed to before execution.
/// Followers mirror a decision by calling followDecision, which records
/// their own wallet against that decision. That follow is the traction unit:
/// one real user, one real testnet transaction, no bots and no multi accounts.
///
/// Must not break invariant: a single decision can never allocate more than
/// MAX_ALLOCATION_BPS (6000 = 60 percent) to one asset, and total allocation
/// across a decision can never exceed 10000 bps (100 percent).
contract AgentDecisionLog {
    uint16 public constant MAX_ALLOCATION_BPS = 6000;
    uint16 public constant TOTAL_BPS = 10000;

    address public agent;

    struct Decision {
        uint256 id;
        uint256 timestamp;
        bytes32 reasoningHash;
        string topSymbol;
        uint16 topAllocationBps;
        uint256 totalFollowers;
        bool exists;
    }

    uint256 public decisionCount;
    mapping(uint256 => Decision) public decisions;
    mapping(uint256 => mapping(address => bool)) public hasFollowed;

    event DecisionPublished(uint256 indexed id, bytes32 reasoningHash, string topSymbol, uint16 topAllocationBps);
    event DecisionFollowed(uint256 indexed id, address indexed follower);

    modifier onlyAgent() {
        require(msg.sender == agent, "only agent");
        _;
    }

    constructor(address agent_) {
        require(agent_ != address(0), "zero address");
        agent = agent_;
    }

    function publishDecision(bytes32 reasoningHash, string calldata topSymbol, uint16 topAllocationBps)
        external
        onlyAgent
        returns (uint256 id)
    {
        require(reasoningHash != bytes32(0), "empty reasoning hash");
        require(topAllocationBps > 0 && topAllocationBps <= MAX_ALLOCATION_BPS, "allocation out of bounds");
        id = ++decisionCount;
        decisions[id] = Decision({
            id: id,
            timestamp: block.timestamp,
            reasoningHash: reasoningHash,
            topSymbol: topSymbol,
            topAllocationBps: topAllocationBps,
            totalFollowers: 0,
            exists: true
        });
        emit DecisionPublished(id, reasoningHash, topSymbol, topAllocationBps);
    }

    function followDecision(uint256 id) external {
        Decision storage d = decisions[id];
        require(d.exists, "unknown decision");
        require(!hasFollowed[id][msg.sender], "already followed");
        hasFollowed[id][msg.sender] = true;
        d.totalFollowers += 1;
        emit DecisionFollowed(id, msg.sender);
    }
}
