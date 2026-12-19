# Field notes from the trenches

Run any story with `node bin/ritel.js demo NAME`, or choose its title in [Playground](../Ritel-Playground.html). Change one number, predict the next line and run it again.

| Story | Experiment |
|---|---|
| [one-more-candle](../examples/one-more-candle.ritel) | Stop the recursion one candle earlier. What did waiting cost? |
| [group-chat](../examples/group-chat.ritel) | Change the peak and see which caller gets a different roast. |
| [round-trip](../examples/round-trip.ritel) | Replace +50% with +100%. A 50% loss needs a 100% gain to recover. |
| [rent-money](../examples/rent-money.ritel) | Change one portfolio and check whether the other changes. |
| [exit-liquidity](../examples/exit-liquidity.ritel) | Compare the same final quote with two entries. |
| [diamond-hands](../examples/diamond-hands.ritel) | Move the dip threshold to 60%. Which branch stops printing a sale? |
| [conviction](../examples/conviction.ritel) | This one fails intentionally with E201. Replace 1000 with 1 to clear the error. Assign the purchase to wallet and print cash(wallet) to see the balance. |

All scenarios are simulations. The examples make no network requests.
