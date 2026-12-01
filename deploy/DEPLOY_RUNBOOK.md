# Base Stocks Maxxing — Deploy runbook, Sun 29 Nov 2026

Prepared 29 Nov 2026 ~12:40 WITA by the proactivity research run, for the
[Hackathon] Base Stocks Maxxing side chat to execute today. Nothing here was
broadcast: no contract is deployed yet, no key was created, no ETH moved.

## What was verified in preparation

- `forge build` passes (exit 0, forge 1.10.1) with the new `foundry.toml`
  (`src = "contracts"`). Artifacts exist: `out/MockStock.sol/MockStock.json`,
  `out/AgentDecisionLog.sol/AgentDecisionLog.json`. Only lint warnings remain
  (missing-events notes in MockStock), no errors.
- Constructor shapes confirmed from source: `MockStock(string name, string
  symbol, uint256 initialSupply)`, 18 decimals; `AgentDecisionLog(address
  agent_)`, agent is the only caller of `publishDecision`, cap 6000 bps single
  asset / 10000 bps total enforced onchain.
- Constructor ABI encoding verified offline with `cast abi-encode`.
- `deploy/deploy-base-sepolia.sh` uses `forge create` (no forge-std needed;
  `forge install` was tried and fails here: not a git repo). It refuses to run
  unless the RPC reports chain id 84532 and the deployer holds >= 0.005 ETH
  testnet, and it writes `deployments.json`, the file `agent/publish.mjs`
  requires before any live publish.
- LIMIT: Base Sepolia RPC was NOT reachable from this research sandbox
  (`cast` to https://sepolia.base.org failed with a tunnel error), so the
  broadcast itself must run from the side-chat agent environment. If the RPC
  is down there too, fall back to `https://base-sepolia-rpc.publicnode.com`.

## IMPORTANT: do NOT use the Nilly wallet fallback today

Last night's plan allowed shifting 0.005 ETH testnet from the Nilly wallet if
the faucet was slow. That fallback is NO LONGER SAFE: the COSROC graduation
this morning (29 Nov ~11:13 WITA, tx
0x52c08ff9f6168d98642d1084a79bf5e3960f8089a9d8ba978d39a0741deec45e) cost ~0.03
ETH and left the Nilly balance at 0.0175 ETH, below its 0.04 ETH guard, with
tomorrow's graduation already paused until sell-back recovers it. Taking
0.005 ETH now would leave Nilly at ~0.0125 ETH. Fund the dedicated StockSage
wallet from a faucet only.

## Steps

1. Create the dedicated StockSage testnet wallet in the side-chat session.
   Store its key 0600 (same pattern as the Nilly key), never paste it in chat.
   Address goes in `deployments.json` as `deployer` automatically.
2. Fund it from a free Base Sepolia faucet (docs / Alchemy faucet). The
   script needs >= 0.005 ETH; six small deploys should cost well under
   0.002 ETH at Base Sepolia gas prices.
3. Run: `bash deploy/deploy-base-sepolia.sh` with `PRIVATE_KEY` and
   `BASE_SEPOLIA_RPC` set. Confirm the printed `deployments.json`.
4. Verify each address on https://sepolia.basescan.org (optional contract
   verification with `--verify` can follow; it needs a Basescan API key and is
   not a blocker for the first decision).
5. Wire the live path in `agent/publish.mjs` (it currently refuses live
   publish on purpose until `deployments.json` exists), then publish the
   2026-11-29 decision onchain and record its tx hash.
6. Update `dashboard/data.json` with the deployed addresses and the first
   decision, then draft the day-1 build-in-public X thread for doom's approval
   (no posting without his word, per the locked decisions).

## Hard boundaries (unchanged)

Testnet only, mock assets only, no real funds, no Quest registration or
submission without doom's explicit go-ahead on 5 Dec. No sybil or
multi-account traction; the Follow flow must stay one real user, one real
testnet transaction.
