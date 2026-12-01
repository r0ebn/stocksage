// Deterministic mock price signals for StockSage Agent.
// Mock assets are SIMULATION ONLY: they mimic stock tickers on testnet and
// give no rights in any real public company.
//
// Prices are generated from a seeded PRNG so every run on the same day and
// seed reproduces exactly the same series. That reproducibility is what lets
// a judge replay the agent decision and get the identical result.

export const MOCK_STOCKS = [
  { symbol: "mAAPL", name: "Mock Apple", basePrice: 232.5 },
  { symbol: "mNVDA", name: "Mock NVIDIA", basePrice: 131.2 },
  { symbol: "mTSLA", name: "Mock Tesla", basePrice: 248.9 },
  { symbol: "mMSFT", name: "Mock Microsoft", basePrice: 428.1 },
  { symbol: "mCOIN", name: "Mock Coinbase", basePrice: 264.4 },
];

// Small fast seeded PRNG (mulberry32). Deterministic across platforms.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedForDate(dateStr) {
  let h = 2166136261;
  for (const ch of dateStr) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Returns 30 daily closes per stock, ending at the stock base price scaled
// by the seeded walk. Pure function of (dateStr) so tests can replay it.
export function generateSeries(dateStr) {
  const series = {};
  for (const stock of MOCK_STOCKS) {
    const rand = mulberry32(seedForDate(dateStr + ":" + stock.symbol));
    const closes = [];
    let price = stock.basePrice * (0.9 + rand() * 0.1);
    for (let i = 0; i < 30; i++) {
      const drift = (rand() - 0.47) * 0.03; // slight upward bias
      price = Math.max(1, price * (1 + drift));
      closes.push(Number(price.toFixed(2)));
    }
    series[stock.symbol] = closes;
  }
  return series;
}

export function momentum(closes) {
  const first = closes[0];
  const last = closes[closes.length - 1];
  return (last - first) / first;
}

export function volatility(closes) {
  const rets = [];
  for (let i = 1; i < closes.length; i++) rets.push((closes[i] - closes[i - 1]) / closes[i - 1]);
  const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
  const varSum = rets.reduce((a, b) => a + (b - mean) ** 2, 0) / rets.length;
  return Math.sqrt(varSum);
}
