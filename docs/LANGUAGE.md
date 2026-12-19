# Language tour

A program is a sequence of statements. Terminate expressions with a semicolon. Names are case sensitive. Comments begin with // and continue to the end of the line.

```ritel
cook double(n) { send n * 2; }
bag i = 1;
grind i < 4 {
  bullish i == 2 { shill("gm"); }
  bearish { shill(double(i)); }
  i = i + 1;
}
```

Functions use lexical scope and have to return with send. Call arguments run left to right. Variables declared with bag belong to their block. Assigning to an existing name updates its nearest binding. A scan iterates over a flat list. based and rekt are true and false. Logical operators short-circuit. Integers use BigInt, with division toward zero. SOL and token quantities have nine fractional digits. Distinct token symbols cannot be added.

```ritel
bag w = portfolio(2 SOL);
w = buy(w, 10 $RITEL, 0.1 SOL);
w = mark(w, $RITEL, 0.2 SOL);
shill(equity(w), unrealized(w));
```

This prints 3.00 SOL and 1.00 SOL. A portfolio operation returns a new value. To retain the original, bind the result to a different name.

### Price paths

A tape starts with a positive SOL quote. Signed percentage changes compound on the preceding quote, rounded down to lamports. fork appends changes without mutating its parent. Zero stays zero. open, each, ath, dip, reclaim and close handlers run in declaration order. Each handler gets step, ticker, price, entry, prev, peak and dd. Drawdown dd is an integer in basis points. A dip event triggers on a threshold crossing. Return from a function to stop early.

See [event semantics](../REPLAY.md), [portfolio reference](../GUIDE.md), [examples](../examples) and [Rito's retrospective functions](PROOF-OF-REGRET.md).

### Embedding

```js
const ritel = require('./src/ritel')
const source = 'shill(6 * 7);'
console.log(ritel.check(source))
console.log(ritel.run(source))
```

lex, parse and compile expose program structure. inspect(source, snapshot, engine) accepts vm or tree and returns output with the last replay trace. The host supplies any public snapshot. Treat source as trusted input. Execution limits assist local experiments and do not isolate malicious programs.
