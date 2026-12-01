#!/usr/bin/env bash
# Deploys StockSage to Base Sepolia (chain 84532) ONLY. Testnet only.
# Mock assets are SIMULATION ONLY, no rights in any real company.
#
# Usage (run from the Base Stocks side-chat agent environment, which has network):
#   export PRIVATE_KEY="$(cat ~/.config/stocksage/testnet-wallet-key.txt)"  # 0600, testnet only, NEVER a mainnet key
#   export BASE_SEPOLIA_RPC="${BASE_SEPOLIA_RPC:-https://sepolia.base.org}"
#   bash deploy/deploy-base-sepolia.sh
#
# The script refuses to run unless the RPC reports chain id 84532 and the
# deployer holds at least 0.005 ETH testnet. It writes deployments.json in the
# project root, which agent/publish.mjs requires before any live publish.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
export PATH="$HOME/.foundry/bin:$PATH"

RPC="${BASE_SEPOLIA_RPC:-https://sepolia.base.org}"
: "${PRIVATE_KEY:?PRIVATE_KEY env is required (testnet-only key, 0600 file, never mainnet)}"

echo "== chain check =="
CHAIN_ID="$(cast chain-id --rpc-url "$RPC")"
if [ "$CHAIN_ID" != "84532" ]; then
  echo "REFUSED: chain id is $CHAIN_ID, not Base Sepolia 84532" >&2
  exit 1
fi

DEPLOYER="$(cast wallet address --private-key "$PRIVATE_KEY")"
echo "deployer: $DEPLOYER"
BALANCE_WEI="$(cast balance "$DEPLOYER" --rpc-url "$RPC")"
echo "balance wei: $BALANCE_WEI"
if [ "$BALANCE_WEI" -lt 5000000000000000 ]; then
  echo "REFUSED: deployer balance below 0.005 ETH testnet; fund from a faucet first" >&2
  exit 1
fi

deploy_mock() {
  local name="$1" symbol="$2"
  forge create contracts/MockStock.sol:MockStock \
    --broadcast --rpc-url "$RPC" --private-key "$PRIVATE_KEY" \
    --constructor-args "$name" "$symbol" 1000000000000000000000000 \
    | grep -oE "Deployed to: 0x[0-9a-fA-F]{40}" | grep -oE "0x[0-9a-fA-F]{40}"
}

echo "== deploying 5 mock stocks =="
AAPL="$(deploy_mock "Mock Apple" "mAAPL")";     echo "mAAPL: $AAPL"
NVDA="$(deploy_mock "Mock NVIDIA" "mNVDA")";   echo "mNVDA: $NVDA"
TSLA="$(deploy_mock "Mock Tesla" "mTSLA")";     echo "mTSLA: $TSLA"
MSFT="$(deploy_mock "Mock Microsoft" "mMSFT")"; echo "mMSFT: $MSFT"
COIN="$(deploy_mock "Mock Coinbase" "mCOIN")";   echo "mCOIN: $COIN"

echo "== deploying AgentDecisionLog (agent = deployer) =="
LOG="$(forge create contracts/AgentDecisionLog.sol:AgentDecisionLog \
  --broadcast --rpc-url "$RPC" --private-key "$PRIVATE_KEY" \
  --constructor-args "$DEPLOYER" \
  | grep -oE "Deployed to: 0x[0-9a-fA-F]{40}" | grep -oE "0x[0-9a-fA-F]{40}")"
echo "AgentDecisionLog: $LOG"

cat > deployments.json <<EOF
{
  "chainId": 84532,
  "network": "Base Sepolia",
  "deployer": "$DEPLOYER",
  "deployedAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "agentDecisionLog": "$LOG",
  "mockStocks": {
    "mAAPL": "$AAPL",
    "mNVDA": "$NVDA",
    "mTSLA": "$TSLA",
    "mMSFT": "$MSFT",
    "mCOIN": "$COIN"
  }
}
EOF

echo "== wrote deployments.json =="
cat deployments.json
echo "Verify on Basescan Sepolia: https://sepolia.basescan.org/address/$LOG"
echo "Next: wire agent/publish.mjs live path, publish the 2026-11-29 decision, update dashboard/data.json."
