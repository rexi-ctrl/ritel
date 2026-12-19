# Read-only Solana snapshots

In [Playground](Ritel-Playground.html), open the Solana panel and choose Local demo for simulated data. Run reads the current snapshot. Clear data removes it from memory. Save JSON downloads a copy.

## Offline terminal example

    node bin/ritel.js --snapshot fixtures/demo.json examples/chain.ritel

The slot() function returns a slot number. A mint snapshot also provides mint(), supplyRaw(), mintDecimals() and supplyText(). Use supplyText() for an exact decimal string. Imported JSON is checked for format only. Its origin and accuracy are unverified.

## Optional mainnet reads

Fetch mainnet contacts api.mainnet-beta.solana.com with finalized commitment. Leave the address blank for getSlot or supply a public mint for getTokenSupply. The endpoint receives your IP and any address you enter. Never enter wallet secrets. Rate limits, browser restrictions and timeouts can prevent reads.

    node bin/ritel.js --fetch-slot > slot.json
    node bin/ritel.js --snapshot slot.json examples/slot.ritel

For supply, replace PUBLIC_MINT_ADDRESS with a public address below.

    node bin/ritel.js --fetch-mint PUBLIC_MINT_ADDRESS > mint.json
    node bin/ritel.js --snapshot mint.json examples/chain.ritel

Keep exports out of commits. The CLI accepts snapshots up to 16 KB. Ritel programs cannot sign or submit transactions. Tests use a mock RPC.
