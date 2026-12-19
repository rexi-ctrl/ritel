# Security and reporting

Ritel is a local experiment. Use programs from sources you trust. Resource limits are not a sandbox. The interpreter and compiler have not received an independent security audit.

If the repository has private vulnerability reporting enabled, use the Security tab to share a minimal reproducer privately. Otherwise ask the maintainer for a private contact channel without publishing sensitive details. Never include credentials or personal data.

The CLI runs programs and REPL submissions in worker threads. Start, Playground and Academy run user edits in browser workers. Each job has a three-second timer. Stop terminates the current editor job. Browser support for workers from local files varies. The Node library API, static inspection commands, generated scenarios and restricted rule evaluators are synchronous. Worker isolation helps responsiveness and cannot guarantee protection against arbitrary resource exhaustion. Review source before running it.
