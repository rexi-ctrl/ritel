# Why am I poor?

Rito checked your code. The exit strategy was a comment.

### My chart says 10 SOL. Why did I end with zero?

`ath` fires on a new high. Printing the price does not sell anything. The [screenshot program](../examples/regret.ritel) only prints two quotes. If you want to model a sale, call sell and retain its returned portfolio.

```ritel
bag w = buy(portfolio(1 SOL), 1 $RITEL, 1 SOL);
bag t = tape $RITEL [1 SOL, +900%, -100%];
replay t {
  ath => {
    bullish holdings(w, $RITEL) > 0 $RITEL {
      w = sell(w, 1 $RITEL, price);
    }
  }
}
shill(cash(w));
```

This toy path has exactly one new high. A real-time program cannot know that a high is the last one. Run this instead with two consecutive positive moves to see the first sale stay final.

### Why do the rules differ between games?

Arena makes a fictional sale at the observed step. Graveyard schedules a sale for the next simulated or imported close after a signal. Time Machine also uses the next close after a manual sell. Prices can change in the gap. See [timing and data](../CLUB.md).

### My program passed check but failed during execution.

The checker knows scopes and call signatures. It cannot know what every function will return. Use the [CLI guide](CLI.md) to compare engines and inspect the generated instructions.
