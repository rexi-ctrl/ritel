# Verification and release notes

Run `npm run verify` in a clean checkout. Run `git diff --exit-code` afterwards to detect stale generated HTML. The local test suite needs no API keys, wallets, external packages or internet. The test command rewrites the four generated HTML pages from the local source templates.

1. Confirm the README example and CLI demo print the same text.
2. Compare VM output and traces with the interpreter. These engines share built-ins and replay logic so parity alone does not prove correctness. Dedicated expected-value checks cover those shared operations.
3. Run a local package smoke test from outside the repo. See [installation](CLI.md).
4. Open all four HTML files. Check the two Arena controls, Academy solutions, Wrapped export and chart cursor on narrow screens. Browser layout needs a real browser in addition to the simulated DOM tests.
5. Before public distribution, verify the MIT notice, check that no imported data is included and review GitHub settings. GitHub Discussions needs to be enabled and categories must match arena and show-and-tell for the supplied templates. No workflow publishes packages or deploys pages.

See [MIT and assets](LICENSING.md). No rights in third-party datasets are granted here. See [market sources](../data/SOURCES.md). This is an independent local release candidate.

## Optional browser checks

With Python Playwright and Chromium installed, run `python tests/browser.py`. Set CHROMIUM to an executable path to use an existing browser. The test uses mobile emulation, visits local files, checks cancellation and rejects unexpected HTTP requests. This is separate from the dependency-free Node suite. For the terminal image, run `python scripts/terminal.py` in an environment with DejaVu Sans Mono. The render uses the current CLI diagnostic and the local Rito icon. Font rendering may vary.

On a physical phone, open each downloaded HTML file directly in a browser. Check the editor with the keyboard visible, rotate the device, load a local file, download a draft, reopen it and try the storage controls. Test keyboard-only navigation and a screen reader before claiming accessibility coverage.

The optional `python tests/first-run.py` suite tests the three-step tutorial, screen resizing, a saved draft round trip, the report export, oversized input rejection, keyboard adjustment and blocked workers. It uses Chromium touch emulation. The suite simulates both clipboard acceptance and denial, a stalled worker and a wrong result. See [device checks](../START-EN.md).
