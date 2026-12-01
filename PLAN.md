# Base Stocks Maxxing — Rencana Garap Kilat
Status: DEPLOYED 29 Nov 2026. Doom delegated in full at 23:38 WITA in chat 12e1c58b; track and concept locked in decisions.tsv. Scaffold built and tested (6/6 node tests, dashboard HTTP 200). Dedicated StockSage wallet 0xa2b636460d117Cc69981c0c7e773DA893c23986f (key 0600 at ~/.config/stocksage/testnet-wallet-key.txt). All faucets failed (CDP page never loaded, thirdweb 404, Bware DNS error); doom then authorized the fallback in chat: 0.015 ETH testnet transferred from the Nilly wallet (tx 0xed44c296364f47bc7bbb8e107e4b28933cd7f98771c2bb7393916831366d034a), leaving Nilly at about 0.0214 ETH, still below its 0.04 guard. Deployed 29 Nov (deployments.json): AgentDecisionLog 0x2b86FDF544c49f855C2690c5EED632B74e4f185d plus 5 MockStocks; deploy cost about 0.00037 ETH. First decision (2026-11-29, top mCOIN 3467 bps) published onchain, tx 0x241471fcd3f0b7a65db573523c993de4bbfed3807ac9bb95fcf20039ee79fce7, verified via decisionCount 1 and matching reasoning hash. Deploy script fix: forge create needs --broadcast on Foundry 1.10.1. Dashboard data.json updated with deployment and first decision. X thread day 1 POSTED by doom 29 Nov. DAY 2 DONE 1 Dec: decision 2 (30 Nov) and decision 3 (1 Dec) published and verified onchain; Follow wired live; local git committed 309e7a9, ready to push. X thread day 2 drafted, dashboard link placeholder until hosting. No registration, no submission, no real funds. Next: combined GitHub 2FA session with doom for StockSage + GnoSeal public repos, then traction push.

## Verified 2026-11-28 23:34 WITA
- Rules live at base.org/stocksmaxxing/rules: Quest Period Nov 5 to Dec 12, 2026 UTC. Quest page timeline still says Dec 12 Submit your project.
- No change found vs deepdive-a.md. Press coverage conflict (Dec 5) remains unresolved.
- SAFE DEADLINE USED: Dec 5, 2026.
- Entry = public X post with demo video tagging @buildonbase + official Submission Form. Max 1 submission per track, can win only 1 track.
- Testnet explicitly allowed, not judged less favorably. No purchase, wallet funding, or token holding required.
- Eligibility: 18+, not OFAC sanctioned resident. Indonesia passes. Solo or team up to 5.
- Winner verification: identity + sanctions screening + IRS W-9/W-8, wallet address, signed declaration. Payout USDC on Base, normally within 30 days after verification.
- Judging per campaign material: 50% real onchain traction, 25% product quality, 25% build in public. Rules section 7 defers weights to Quest Page.
- Compliance: must comply with securities/commodities/derivatives/lending/prediction laws; must not claim rights in a public company that the asset does not give. Launching a token is optional.

## Recommended track and concept
Track: Agentic Stock Finance
Concept working name: StockSage Agent on Base Sepolia
- Mock tokenized stock tokens on Base Sepolia testnet only, clearly labelled simulation, no claim on any real public company.
- An autonomous agent researches mock stock signals daily, publishes its reasoning hash and portfolio decision onchain, and executes small testnet swaps automatically, reusing the Nilly bot pattern (trade-run, cron, guardrails).
- Public dashboard shows every agent transaction with Basescan links, reasoning, and performance.
- Traction mechanism (real users, no sybil, no multi-account, rules void automated/multi-account submissions): a Follow button lets a visitor connect their own testnet wallet and mirror the agent decision in one click, creating their own real testnet transaction. Plus a daily public leaderboard of followers.
- Build in public: daily X thread on @r0ebn from Nov 29 to Dec 4 with tx links, screenshots, and lessons; final demo video Dec 4.

Why this wins over alternatives:
- Meme and Community Economies: needs a real community in 7 days, weakest fit.
- Programmable Stock Markets: strong but heavier infra (index/structured product) and higher securities optics.
- Agentic: direct reuse of Nilly Base Sepolia wallet, bot, cron, and doom trading experience; fastest credible path to daily onchain activity.

## Daily plan backward from Dec 5
- Sat Nov 28 night: doom decision on track and concept. Scaffold local repo, contract skeleton, agent skeleton.
- Sun Nov 29: Deploy mock stock tokens + agent decision contract to Base Sepolia. Agent v1 runs first onchain decision. X post day 1.
- Mon Nov 30: Dashboard live locally/public preview, Follow mirror flow works end to end. Note: Hookline BuildHybridAI deadline Dec 1 06:00 WITA takes priority that morning if conflict.
- Tue Dec 1: Traction push 1: invite real testnet users via X and Base communities, onboarding doc with faucet steps. Daily agent run + thread.
- Wed Dec 2: Traction push 2, fix onboarding friction, publish traction snapshot (unique wallets, tx count, all verifiable on Basescan).
- Thu Dec 3: Feature freeze at night. Note: G2 Glance winners announced Dec 3, keep this day light.
- Fri Dec 4: Record demo video, write submission copy, rehearse full submission form without submitting.
- Sat Dec 5: SAFE SUBMIT DAY. Submit only with doom explicit approval in this chat: X demo post tagging @buildonbase, then Submission Form. If Dec 12 is later confirmed in writing on Quest Page, use Dec 6 to Dec 11 only for extra traction and a refreshed submission update if allowed.

## Hard boundaries
- No registration, Apply Now form, submission, wallet connection to the Quest, or real funds without doom explicit approval in this chat.
- Testnet only. Mock assets only. No real stock claims.
- No sybil farming, no multi-account traction, no bought engagement. Traction must be real and verifiable.

## Decisions needed from doom
1. Approve track Agentic Stock Finance and StockSage concept, or pick the backup Programmable index concept.
2. Approve daily build in public threads on X @r0ebn starting Nov 29 (drafts shown first, no posting without approval).
3. Confirm Dec 5 as the internal submit deadline despite official Dec 12 text.
