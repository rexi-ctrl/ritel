# Your first portfolio

Open [Start](Ritel-Start.html) for a guided experiment or paste this into [Playground](Ritel-Playground.html).

```ritel
bag w = portfolio(5 SOL);
w = buy(w, 100 $RITEL, 0.02 SOL);
w = sell(w, 40 $RITEL, 0.04 SOL);
w = mark(w, $RITEL, 0.01 SOL);
shill(cash(w), equity(w));
shill(realized(w), unrealized(w), pnlTotal(w));
```

The first line shows 4.60 SOL in cash and 5.20 SOL in equity. The sale realized 0.80 SOL. The remaining 60 tokens are down 0.60 SOL at the latest mark. Total profit is 0.20 SOL.

| Expression | Behavior |
|---|---|
| portfolio(amount) | Start with nonnegative SOL |
| buy(w, quantity, price) | Debit cost rounded up to lamports |
| sell(w, quantity, price) | Credit proceeds rounded down and remove a proportional share of cost |
| mark(w, symbol, price) | Change the valuation of an open position |
| holdings(w, symbol) | Return a quantity with the given ticker |
| equity(w) | Sum cash and marked positions |

Prices are per token. Assign the returned portfolio to keep changes. The limit is 128 open positions. No automatic fees or slippage apply.

## Reading a failure

E204 means division by zero. Read the line number and hint. Use --plain to remove Rito's jokes. Try the [CLI checker](docs/CLI.md) to inspect names and calls without executing your program. In Playground, choose VM or Interpreter. The AST and Bytecode buttons show the intermediate representations.

Continue with [replay](REPLAY.md) or [the language tour](docs/LANGUAGE.md).
