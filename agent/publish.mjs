// Publish a StockSage decision onchain to Base Sepolia.
// DRY RUN BY DEFAULT. A live publish needs:
//   node agent/publish.mjs YYYY-MM-DD --live
// with deployments.json present (written by the deploy script) and
//   STOCK_SAGE_PRIVATE_KEY_FILE=<path to the testnet only key file, mode 0600>
//   BASE_SEPOLIA_RPC=<rpc url, default https://sepolia.base.org>
// Without --live this script only prints the decision and its reasoning hash.
// Testnet only. The chain id guard refuses any network that is not
// Base Sepolia (84532). Never point this at a mainnet key.
// Live sending uses `cast send` (Foundry, already verified here) against
// AgentDecisionLog.publishDecision(bytes32,string,uint16).

import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { buildDecision } from "./agent.mjs";

const BASE_SEPOLIA_CHAIN_ID = 84532;
const RPC = process.env.BASE_SEPOLIA_RPC || "https://sepolia.base.org";

const dateStr = process.argv.find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a)) || new Date().toISOString().slice(0, 10);
const live = process.argv.includes("--live");
const decision = buildDecision(dateStr);
const top = decision.allocations.reduce((m, a) => (a.bps > m.bps ? a : m), decision.allocations[0]);

console.log(JSON.stringify({
  mode: live ? "live requested" : "dry run",
  chainIdGuard: BASE_SEPOLIA_CHAIN_ID,
  date: decision.date,
  topSymbol: top.symbol,
  topAllocationBps: top.bps,
  reasoningHash: decision.reasoningHash,
}, null, 2));

if (!live) {
  console.log("Dry run only. Nothing was sent onchain.");
  process.exit(0);
}

let deployments;
try {
  deployments = JSON.parse(readFileSync(new URL("../deployments.json", import.meta.url), "utf8"));
} catch {
  console.error("Live publish refused: deployments.json not found. Deploy first (see PLAN.md, 29 Nov).");
  process.exit(1);
}
if (deployments.chainId !== BASE_SEPOLIA_CHAIN_ID) {
  console.error("Live publish refused: deployments.json chain id is not Base Sepolia 84532.");
  process.exit(1);
}
const contract = deployments.agentDecisionLog;
if (!/^0x[0-9a-fA-F]{40}$/.test(contract || "")) {
  console.error("Live publish refused: deployments.json has no valid agentDecisionLog address.");
  process.exit(1);
}
const keyFile = process.env.STOCK_SAGE_PRIVATE_KEY_FILE;
if (!keyFile) {
  console.error("Live publish refused: STOCK_SAGE_PRIVATE_KEY_FILE is required.");
  process.exit(1);
}
const privateKey = readFileSync(keyFile, "utf8").trim();

// Chain guard, checked live against the RPC before any broadcast.
const chainId = execFileSync("cast", ["chain-id", "--rpc-url", RPC], { encoding: "utf8" }).trim();
if (Number(chainId) !== BASE_SEPOLIA_CHAIN_ID) {
  console.error(`Live publish refused: RPC reports chain id ${chainId}, not Base Sepolia 84532.`);
  process.exit(1);
}

const out = execFileSync(
  "cast",
  [
    "send", contract,
    "publishDecision(bytes32,string,uint16)",
    decision.reasoningHash, top.symbol, String(top.bps),
    "--rpc-url", RPC,
    "--private-key", privateKey,
    "--json",
  ],
  { encoding: "utf8", env: { ...process.env, PATH: `${process.env.HOME}/.foundry/bin:${process.env.PATH}` } }
);
const receipt = JSON.parse(out);
console.log(JSON.stringify({
  status: receipt.status === "0x1" || receipt.status === 1 ? "published" : "unknown",
  transactionHash: receipt.transactionHash,
  blockNumber: receipt.blockNumber,
  contract,
  date: decision.date,
  reasoningHash: decision.reasoningHash,
}, null, 2));
