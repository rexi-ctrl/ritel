# Proof of Regret

Rito bought one token. His screenshot got a 10×. His wallet did not.

```ritel
bag run = tape $RITEL [1 SOL, +900%, -95%];
bag gone = devLeft(run);
bag exit = ticks(gone) - 1;
shill(regret(gone, exit));
shill(hopium(gone, exit));
shill(roast(gone, exit));
```

| Function | Definition |
|---|---|
| peakStep(t) | First index of the highest quote in the entire path |
| regret(t, i) | Highest price anywhere on t minus price at step i, in SOL for one token |
| hopium(t, i) | Fraction of steps 1 through i strictly below entry, in whole basis points rounded down. Returns zero at step 0 |
| devLeft(t) | New path with an extra final quote of zero. Fictional scenario only |
| roast(t, i) | Deterministic joke selected from the exit price and where it sits relative to the peak |

The example returns 10 SOL of hindsight gap and 6666 bps because two of the three observations after entry were below 1 SOL. This gap is not realized PnL. The peak may have occurred after your exit. Arena conditions cannot call these functions. See [Hall of Shame](../examples/hall-of-shame.ritel) to compare endings.
