# Data policy · 19 December 2026

## Included in this repository

`markets.json` contains 288 entirely synthetic observations. RUGLAB, BOUNCE and STAIRS are invented scenarios of 96 points each. The sample dates begin on 1 January 2000 and serve only as a clock. There is no correspondence to historical trades. Regenerate with `node scripts/scenarios.js`. The generator uses only the rules in its own source. The demo Solana fixture is fictional. These examples are covered by [MIT](../LICENSE) to the extent rights apply.

## Bring your own data

Open Graveyard and select a local CSV, or use `node bin/ritel.js graveyard my-data.csv 25`. Use 2–1200 observations in increasing UTC order. Prices must be positive, at most 7 whole digits and 8 decimal places. Use plain comma-separated rows without quotes. Example:

```csv
close_utc,close_usdt
2000-01-01T00:00:00Z,1.00
2000-01-01T04:00:00Z,1.25
2000-01-01T08:00:00Z,0.80
```

CSV data stays in memory in Club. Any CSV or program export from that window includes your input prices. Keep such exports private unless you have rights to redistribute the data. Only simulation outcomes are stored by the progress feature. Clear local progress to remove them.

## Optional history viewer

Graveyard accepts a separate ritel-cm-1 JSON file. The optional history pack, distributed separately, contains selected daily CapMrktEstUSD and ReferenceRateUSD observations for PNUT, MELANIA and BOME. Original data by [Coin Metrics, Inc.](https://github.com/coinmetrics/data), under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) per its [license](https://github.com/coinmetrics/data/blob/master/LICENSE). The pack selects available dates, drops missing observations, rounds values and changes the format. No endorsement is implied. Preserve attribution and the license link, describe changes and use only for noncommercial purposes. No pack data is embedded in this repository. The viewer separates market capitalization from price and never passes either metric to a trading rule. It checks structure, not provenance.

## Why the old archives were retired

The pre-4.1 release included 856 Binance Spot REST closes for PNUT and BOME, plus 49 Gate API closes for MELANIA. I could not verify unrestricted redistribution under MIT. Free access alone does not settle reuse rights.

- [Binance Vision terms](https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md), sections 2–4, describe a separate dataset license, CC BY-NC-SA 4.0, with additional terms including hosting restrictions. The old files were obtained via Spot REST. Applicability of the Vision terms to that specific route was not established, and no MIT grant was identified.
- [Gate user agreement](https://www.gate.com/legal/user-agreement), section 16, limits the license for Gate intellectual property. No express permission to redistribute the old price series as MIT was identified. This does not determine the protectability of individual price facts.

Use the clean 5.0.3 export for future distribution. Keep older ZIPs, Git bundles, embedded HTML and generated historical exports separate from the public tree. Do not merge earlier Git history or tags into this release.
