# Ritel licensing and project identity

Ritel is an independent hobby project.

The [MIT License](../LICENSE) applies to the project code, docs, samples, synthetic data and the project's own rights in its generated artwork. The collective copyright line is “2026 Ritel contributors”. Keep the notice and permission text when sharing copies or substantial portions. Each standalone HTML build carries the same notice. MIT permits commercial reuse. No endorsement, affiliation or trademark rights are offered.

The MIT grant does not cover third-party data, user imports, optional external snapshots or external brand marks. [Data provenance](../data/SOURCES.md) covers the separate noncommercial data option. The repository has no runtime npm dependencies. The project does not include Rattle source. If you add outside material, document its license before merging.

## Release checklist

1. Start with the clean 5.0.3 source archive. Keep pre-4.1 bundles out of this repository. Older commits can still contain historical exchange data.
2. Keep personal CSV files, snapshot JSON and any optional noncommercial history pack outside the public repository. In particular, never place these inputs in tests or fixtures.
3. Regenerate the offline tools with `node build.js`. Run `npm run verify` and review the release contents before distribution. The runtime fetches no exchange data.
4. Keep LICENSE in the release. The build also includes its notice in each standalone HTML file.

Sources for [MIT](https://opensource.org/license/mit) and [external data terms](../data/SOURCES.md).
