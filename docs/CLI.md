# Terminal guide

Use Node.js 22 or 24. Check with `node --version`. The full repo runs directly, including offline. All examples below run from its root.

```sh
node bin/ritel.js --version
node bin/ritel.js examples
node bin/ritel.js check examples/fork.ritel
node bin/ritel.js --tree examples/fork.ritel
node bin/ritel.js --bytecode examples/gm.ritel
node bin/ritel.js --json demo proof-of-regret
node bin/ritel.js --snapshot fixtures/demo.json examples/chain.ritel
node bin/ritel.js graveyard RUGLAB 25
```

### Optional local installation

Install the local folder with `npm install --global --offline --ignore-scripts .` from the repo root if your npm prefix is writable. Keep that folder in place when npm uses a link. Alternatively run `npm pack --offline` and install the resulting local archive with `npm install --global --offline --ignore-scripts ./ritel-lang-5.0.3.tgz`. This is a private package. There is no registry dependency. Remove the command using `npm uninstall --global ritel-lang`.

Once installed, run `ritel init first.ritel`, then `ritel check first.ritel` and `ritel first.ritel`. Existing files are never overwritten by init. To read standard input, pass a single dash as the filename.

| Option | Behavior |
|---|---|
| demo [name] | Run a bundled example. The default is regret. The chain and slot demos use local fixtures unless a snapshot is provided. |
| check FILE | Check compilation, duplicate names, variable scope, function arity and top-level returns. No user program runs. |
| --tree, --vm | Choose tree evaluation or the default RVM1 stack machine. |
| --tokens, --ast, --bytecode | Print a compiler intermediate form. |
| --lang en | English diagnostics (default). |
| --plain | Hide Rito's jokes in diagnostics. Explicit roast() calls still print. |
| --json | Output structured results and errors. Program output is in output and the last replay is in trace. |
| arena SEED A B | Four digits followed by two quoted rules. Applies Club timing. |
| graveyard SYMBOL PERCENT | RUGLAB, BOUNCE, STAIRS or a local CSV, whole percentages 1–100. JSON returns fractions. |
| --fetch-slot, --fetch-mint ADDRESS | Explicit network access, separate from execution. See [Solana](../SOLANA.md). |

Exit status is 0 for success and 1 for errors. A negative simulated return is a successful computation. The checker inspects unreachable branches. It cannot guarantee runtime types, global initialization order, termination or sufficient virtual funds.

## Interactive session

Run `node bin/ritel.js repl`. Try the following lines.

```text
bag w = portfolio(2 SOL);
w = buy(w, 5 $RITEL, 0.2 SOL);
= cash(w)
= holdings(w, $RITEL)
.source
.exit
```

The results are 1.00 SOL and 5.00 $RITEL. A leading equals sign evaluates an expression without saving it. Balanced multiline blocks submit automatically. Use .cancel for unfinished input, .clear to start over, .source to print accepted code and .exit to leave. Ctrl+C interrupts active work in an interactive terminal.

The session replays accepted statements in memory on each submission. Only new output is shown. Failed submissions leave the previous session intact. The same source, output and step limits apply cumulatively. Sessions do not write history to disk. Piped sessions continue after an error and return status 1 if any command failed or a multiline block was incomplete at the end.
