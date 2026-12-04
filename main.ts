// Bitcoin Prediction: Price Tomorrow — make.fun bounty
// u-keen-pika-30-bitcoin-prediction-price-tomorrow-20f772fe
//
// Writes one short Bitcoin price forecast for the close of the day after
// entries close (Saturday 6 December 2026, UTC daily close) to
// /output/entry.txt. The sandbox has no network, so the forecast is built
// from a market snapshot taken at build time (4 Dec 2026, morning UTC)
// and derived with plain arithmetic — a Fibonacci retracement of the
// 3 December crash — rather than guessed.
//
// Market snapshot (public exchange data, 4 Dec 2026, ~04:30 UTC):
//   3 Dec 2026 (UTC): open $58,935, high $59,640, low $50,855,
//                     close $51,956 — a -12% flush, the lowest print
//                     since August 2024.
//   Trigger: US quantum-encryption warnings; ~$2.64B of liquidations
//            in 24h and ~$200B wiped off crypto market cap.
//   4 Dec morning: BTC trading ~$52,300-$53,600, basing above $51k.
//   7-day range going into 4 Dec: $51,802-$61,639.
//   Next support below the 3 Dec low: the $48,000-$49,000 neckline
//   zone flagged by chart analysis of the selloff.
//
// The call: after a liquidation cascade clears weak longs, the market
// typically retraces part of the drop before deciding direction. Halfway
// back up the $58,935 -> $50,855 crash range is $54,895, which rounds to
// the $55,000 psychological level — a natural magnet for weekend
// short-covering into the Saturday close. A daily close under the
// $50,855 low ($50,800) kills the thesis and opens $48,000.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// --- Market snapshot (USD), recorded at build time, 4 Dec 2026 --------
const DEC3_OPEN = 58935; // 3 Dec UTC open
const DEC3_LOW = 50855; // 3 Dec UTC low (intraday, lowest since Aug 2024)
const DEC3_CLOSE = 51956; // 3 Dec UTC close
const LIQUIDATIONS_B = 2.64; // 24h liquidations, $ billions
const SUPPORT = 51000; // level BTC is basing above on 4 Dec
const INVALIDATION = 50800; // just under the 3 Dec low
const NEXT_SUPPORT = 48000; // neckline zone if the low breaks
const TARGET_DATE = "6 Dec"; // close of the day after entries close

// --- Derivation ---------------------------------------------------------
// Size of the 3 Dec crash, measured open-to-low.
const crashRange = DEC3_OPEN - DEC3_LOW; // 8,080

// 50% Fibonacci retracement of that crash: the halfway-back level.
// After a liquidation cascade, the first natural magnet for a bounce
// is the midpoint of the drop, before the market decides direction.
const FIB_RETRACEMENT = 0.5;
const fib50 = DEC3_LOW + FIB_RETRACEMENT * crashRange; // 54,895

// Round to the nearest $500: a clean psychological level the market
// actually trades around, and the number the forecast commits to.
const forecast = Math.round(fib50 / 500) * 500; // 55,000

// The retracement level itself, rounded to the nearest $100 for the text.
const retracement = Math.round(fib50 / 100) * 100; // 54,900

// Sanity checks on the derivation — a broken chain must fail loudly
// rather than ship a nonsense number.
if (crashRange <= 0) throw new Error("crash range must be positive");
if (forecast <= DEC3_CLOSE) throw new Error("forecast must sit above the crash close");
if (forecast - DEC3_LOW > crashRange) throw new Error("forecast overshoots the crash range");

// --- Compose the entry --------------------------------------------------
const usd = (n: number) => "$" + n.toLocaleString("en-US");

const entry =
  `Bitcoin closes ${TARGET_DATE} at ${usd(forecast)}. ` +
  `3 Dec's -12% flush to ${usd(DEC3_LOW)} on ${usd(LIQUIDATIONS_B)}B liquidations ` +
  `cleared weak longs; BTC holds $${SUPPORT / 1000}k. ` +
  `A 50% retracement of the ${usd(DEC3_OPEN)}-${usd(DEC3_LOW)} crash is ` +
  `${usd(retracement)}, and weekend short-covering carries it to ${usd(forecast)}. ` +
  `Wrong below ${usd(INVALIDATION)} - then ${usd(NEXT_SUPPORT)} opens.`;

// --- Gate: the entry must be 1-280 UTF-8 characters, ASCII only --------
if (entry.length < 1 || entry.length > 280) {
  throw new Error(`entry is ${entry.length} chars, must be 1-280`);
}
if (/[^\x00-\x7F]/.test(entry)) {
  throw new Error("entry must be ASCII so char count equals byte count");
}
if (!entry.includes(usd(forecast))) {
  throw new Error("entry must state the forecast price");
}

// --- Write it -----------------------------------------------------------
const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, entry, "utf8");

console.log(`forecast: ${usd(forecast)} for the ${TARGET_DATE} close`);
console.log(`retracement (50% of ${usd(crashRange)} crash): ${usd(retracement)}`);
console.log(`entry (${entry.length} chars) -> ${outPath}`);
console.log(entry);
