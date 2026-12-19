# Ritel • A first experiment

Open Ritel-Start.html in a modern browser. No wallet, install or internet connection is needed. Ritel is a programming language for expressing and comparing rules on simulated Solana token price paths.

Start with one fictional token worth 1 SOL. Choose Rug pull. The simulated price rises to 3 SOL, then falls to 2.10 SOL. A 25% rule triggers at the observed 30% drop. Holding through the entire path loses 1 SOL.

Keep the rule and choose Recovery. The same early sale now misses a rebound. Move the threshold to 40% to see why. Change Only up to test what happens if there is never a dip.

## Try your first edit

Tap **Restart**, **Try Recovery at 25%**, **Test a 40% drop**, then **Edit my first rule**. Find the line containing `dip 40%`. Replace 40 with 25. Tap **Run**. Exit profit changes from 5.30 to 1.10 SOL. Holding earns 5.30 SOL. The chart still shows the slider rule so you can compare it to your edit.

Use **Download** to keep your source. Under **Write your own program**, choose **Open a saved draft** to load it again. Review the code before pressing Run. Restart resets the simulated chart and preserves a separate draft. Closing the page discards unsaved changes.

## Check this device

Open Start. The top-right button shows your result automatically. Tap the result, then **Copy report**. Paste it into a chat only if you want to share it. There are no required manual steps.

- **Ready** means the page fits and both language engines, the replay example and the editor worker passed.
- **Limited** means the chart is usable but a check needs attention. Follow the suggestion and tap **Run again**.
- **Check needed** means the simulated chart may be unreliable. Try a fresh copy in another browser.

If copying is blocked, long-press the selected report and choose Copy. **View report** also offers **Save as text**. Only the app version, timestamp, viewport, check outcomes and guidance appear in the report. The check uses a separate sample. It never reads your draft or uploads results.

These quick checks cannot confirm native touch, keyboard behavior, phone rotation or downloaded file access. If you want to test those too, try editing a line, rotating the screen and reopening a saved draft.

## Your first program

Open the editor, paste the program and press Run.

```ritel
bag chart = tape $RITEL [1 SOL, +200%, -30%, -100%];
replay chart {
  ath => shill("New high", price);
  dip 25% => shill("First crossing", price);
  close => shill("Last price", price);
}
```

Each percentage applies to the preceding price. A dip fires on a new crossing of the drawdown threshold. It can fire again after recovery. Inside a function, send returns immediately, which is how the generated example stops at the first exit. The chart follows the slider. Your custom code writes to the editor output. Download your draft before closing.

The advanced playground includes the compiler view, local portfolio examples and optional read-only Solana snapshots. No example sends trades. Fictional paths exclude fees, slippage and liquidity constraints.
