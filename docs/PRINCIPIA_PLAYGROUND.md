# Bridge Playground

Six editable DOM examples for Bridge 1.1.1. The new browser bundle includes
Freedom and SumiJS; the normal package entry points remain unchanged.
Principia loads `dist/browser/index.js` directly from the pinned npm release.
No CDN transformation, visitor override or sandbox policy changes are needed.

## Build and verify before publishing

```bash
npm version 1.1.1 --no-git-tag-version
npm run typecheck
npm test
npm run build
node --experimental-vm-modules scripts/verify-principia-bridge.mjs .
npm pack --dry-run
```

The dry run must list `dist/browser/index.js`. Test all six examples against
the browser bundle using a local Principia instance and a local asset override
before publishing. After publishing, clear any old visitor asset overrides and
verify all six examples on the production site using the manifest default.

For a quick local test, run `npx --yes http-server dist/browser --cors -p 4179`
and use `http://localhost:4179/index.js` as the primary asset override in local
Principia. The production manifest requires the published 1.1.1 release.

The native window constructor now subscribes after the engine binding is
initialized, avoiding a synchronous render callback during construction.
