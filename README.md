# StockSage Agent

Base Stocks Maxxing Builder Quest — track **Agentic Stock Finance**.
An autonomous agent that researches mock tokenized stocks on **Base Sepolia testnet**, commits a hash of its written reasoning onchain before acting, executes its decision, and lets real users follow a decision with their own testnet wallet in one click.

**Simulation only.** Mock assets (mAAPL, mNVDA, mTSLA, mMSFT, mCOIN) mimic stock tickers for the demo. They are not securities, give no rights in any real public company (no voting, no dividends, no equity), and have no monetary value. No real funds are used anywhere in this project.

## The moment
A judge opens the dashboard, reads the agent reasoning, checks the same reasoning hash in the onchain decision log, then follows the decision with a testnet wallet and watches their own follow appear in the contract. Research, commitment, execution, and traction are all verifiable in under a minute.

## Layout
- `contracts/MockStock.sol` — minimal mock stock token, simulation labelled in its own docs.
- `contracts/AgentDecisionLog.sol` — publishes decisions (reasoning hash, top allocation) and records follows. Enforces the single asset allocation cap onchain.
- `agent/signals.mjs` — deterministic seeded mock price series; a judge can replay any date and get identical data.
- `agent/agent.mjs` — scoring (momentum rewarded, volatility penalised), allocation builder, reasoning writer.
- `agent/publish.mjs` — dry run by default; live publish is guarded by chain id 84532, explicit flag, key file env, and deployments.json.
- `dashboard/index.html` — public dashboard reading `dashboard/data.json`.
- `test/agent.test.mjs` — node:test suite, including the must not break allocation caps and a proof that the cap check itself can fail.

## Run locally
```bash
node agent/agent.mjs 2026-11-29
node --test test/agent.test.mjs
node agent/publish.mjs 2026-11-29
```

## Must not break
1. A decision never allocates more than 6000 bps (60 percent) to one asset.
2. Allocations never sum above 10000 bps (100 percent).
3. Nothing in this repo can send a mainnet transaction: publish is dry run by default and chain guarded to Base Sepolia 84532.

## Status
Scaffold built 28 Nov 2026 under doom full delegation (see decisions.tsv).
Next: 29 Nov deploy contracts to Base Sepolia, wire publish and follow, first onchain decision, first build in public draft for doom.
Safe internal deadline: 5 Dec 2026 (official rules say 12 Dec; press coverage said 5 Dec; the earlier date governs).
