![Ritel and Rito following a price chart over coffee](mascot/banner.png)

# Ritel

**A serious programming language for unserious people.**

Take a screenshot at 10×. Forget to sell. Replay the whole mistake in ten lines.

Ritel is a small programming language for the Solana trenches. Write a rule, give the same chart three endings and see which one ruins your group chat. All examples run offline with simulated funds.

[Start on your phone](Ritel-Start.html) · [Playground](Ritel-Playground.html) · [Arena](docs/ARENA.md) · [Language](docs/LANGUAGE.md) · [MIT](LICENSE)

## Your first 10×

```ritel
bag t = tape $RITEL [
  1 SOL, +900%, -100%
];

replay t {
  ath =>
    shill("Screenshot:", price);
  close =>
    shill("Wallet:    ", price);
}
```

```text
Screenshot: 10.00 SOL
Wallet:     0.00 SOL
```

Here, `tape` stores the price path. `ath` fires at a new high. `close` fires at the last price. Printing a price does not sell anything.

## Run it locally

**Phone or laptop** · Download [Ritel-Start.html](Ritel-Start.html) and open the saved file in your browser. If you see source code, use the file’s download button first. No wallet, account or installation needed.

1. Tap **Try Recovery at 25%**. Your rule sells before the rebound.
2. Tap **Test a 40% drop**. Now the same wallet holds to the end.
3. Tap **Edit my first rule**. Change `dip 40%` to `dip 25%` and press **Run**. You should see 1.10 SOL in profit against 5.30 SOL for holding.

**Quick check** · Start tests the browser automatically. Tap the result at the top, then **Copy report** if you want to share it. You can keep using the chart during the check.

**Terminal** · Open the extracted repository in a terminal with Node.js 22 or 24. Run the example above with one command.

```sh
node bin/ritel.js demo
```

## Pick your next experiment

| Try | What happens |
|---|---|
| [Playground](Ritel-Playground.html) | Edit 21 examples and inspect each replay step. |
| [Fork](Ritel-Fork.html) | Lock a rule before the chart splits into three endings. |
| [Club](Ritel-Club.html) | Duel a friend in Arena or solve eight Academy exercises. |
| [Graveyard](data/SOURCES.md) | Replay synthetic paths or import a local CSV in Club. |
| [Six trench stories](docs/TRENCHES.md) | Learn recursion by waiting for one more candle. |

Download each HTML file before opening it. Each works independently. The chart in Start works even when a browser blocks editor workers. See [first steps and device checks](START-EN.md).

## Meet Rito, your compiler’s unpaid intern

![Ritel prints a 10 SOL screenshot and a 0 SOL close. Rito then flags a 1,000 SOL order against a 1 SOL balance.](mascot/terminal.png)

Run `node bin/ritel.js demo conviction` to get this intentional error. Rito shows the failing statement, the order cost and your balance. Use `--plain` to skip the roast. The image frames the actual CLI output.

## Try the terminal

```sh
node bin/ritel.js repl
```

Enter these lines one at a time. Then [try a terminal duel](docs/ARENA.md).

```text
bag t = tape $RITEL [
  1 SOL, +900%, -100%
];
= quote(t, 1)
= roast(t, 2)
.exit
```

## What makes it Ritel?

```ritel
bag gm = tape $RITEL [
  1 SOL, +100%, -10%
];
bag rug = fork gm [
  -30%, -100%
];
bag moon = fork gm [
  -30%, +200%
];

scan path in [rug, moon] {
  replay path {
    dip 25% =>
      shill("Sell", price);
    close =>
      shill("Hold", price);
  }
}
```

Both branches first signal at 1.26 SOL. Holding ends at 0 SOL on one and 3.78 SOL on the other. A rule can be perfectly consistent and still make you look silly.

## Under the hood

[Language tour](docs/LANGUAGE.md) · [Parser and VM](src/ritel.js) · [Compiler](src/compiler.js) · [Library](src/stdlib.js) · [Why am I poor?](docs/WHY-AM-I-POOR.md)

[Contribute](CONTRIBUTING.md) · [Verification](docs/VERIFY.md) · [Security](SECURITY.md) · [Changes](CHANGELOG.md) · [Licensing](docs/LICENSING.md)

**5.0.3** · Run `npm run verify` to test the engines, rebuild all four offline pages and check the local package. Edit the templates and source files. The HTML files are generated.

Ritel is an independent hobby project inspired by [Rattle](https://github.com/anthropics/rattle). No affiliation with Anthropic or Solana. Simulations omit fees and liquidity unless explicitly modeled. Only an explicit RPC action fetches public data. Programs cannot submit transactions.
