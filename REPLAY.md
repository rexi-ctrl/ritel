# Tape and replay

```ritel
bag chart = tape $RITEL [1 SOL, +100%, -50%, -25%, +100%];
replay chart {
  ath => shill("Peak", step);
  dip 50% => shill("Half off", step);
  reclaim 1 SOL => shill("Back", step);
}
```

Follow 1 → 2 → 1 → 0.75 → 1.5 SOL. The program prints Peak 1, Half off 2 and Back 4. Each change compounds on the previous quote, rounded down to a lamport. A tape begins with positive SOL. Moves require a sign, allow two decimal places and cannot fall below −100%. Zero stays zero.

| Event | Trigger |
|---|---|
| open | Step zero |
| each | Every step |
| ath | A price strictly above all earlier prices |
| dip 50% | Drawdown crosses from below 50% to at least 50% |
| reclaim 1 SOL | Price crosses from below the level to at least the level |
| close | Final step |

Dip thresholds range from 0.01% to 100%. Exact integer comparisons determine crossings. A reclaim level is a positive SOL expression evaluated once before replay. Handlers run in source order with fresh local scopes. They share changes to outer variables. Inside a function, send exits the function immediately.

Each handler receives ticker, step (zero-based), entry, price, prev, peak and dd (drawdown in whole basis points). At step zero, prev equals entry. A [fork](FORK.md) appends moves to a copy.
