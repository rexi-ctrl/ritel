# Arena challenge format

Start a thread called **R22-5203 / Can you beat holding?** Each player loads the same digits in Ritel Club, locks A locally, then exchanges the plain-text R22 code in a reply. Paste the other code as B and reveal. No payment, accounts or server in the app. Replies are public. There is no hidden commit or external enforcement.

Post your score and the path where your decision hurt most. A and B switch places on the opponent's device. One point per path won, ties give no points. Use [the Club guide](../CLUB.md) for timing and units.

## Terminal duel

From the repository root, run the following command with Node.js 22 or 24.

```sh
node bin/ritel.js arena 5203 "dd >= 2500" "price >= 3 SOL"
```

The first rule exits at 25% drawdown and wins two of three paths. The second waits for a quote of at least 3 SOL. Replace 2500 with 4000 to compare the outcome.
