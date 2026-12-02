# Bridge Playground

Six editable DOM examples for Bridge 1.1.0, including a headless-engine flagship, native terminal window and theme-token gallery. All sample commands operate on local demonstration data, not the OS or network.

## Browser asset compatibility

Bridge 1.1.0 externalizes Freedom and SumiJS. Its raw npm entry is not a self-contained browser ESM. The manifest requests jsDelivr's `+esm` transform; its dependency imports can still be rejected by Principia's package-scoped CSP. The transformed module has not been tested against the live CDN.

If the package fails to load, open **Asset sources**, choose **Primary package**, select **esm.sh standalone** and apply the generated URL. Run again. Alternatively use a custom URL `https://esm.sh/@blcklab/bridge@1.1.0?bundle`. These are visitor-approved session overrides, not permanent manifest configuration. Do not relax the default sandbox policy. CDN availability and compatibility must be checked in your browser.

For a deterministic local override, create an isolated temporary directory with `npm install --prefix "$CHECK_DIR" --no-save @blcklab/bridge@1.1.0 esbuild`, then run the published-package verification below. Bundle the actual package with `"$CHECK_DIR/node_modules/.bin/esbuild" "$CHECK_DIR/node_modules/@blcklab/bridge/dist/index.js" --bundle --platform=browser --format=esm --outfile="$CHECK_DIR/bridge-browser.mjs"`. Serve that directory with `npx --yes http-server "$CHECK_DIR" --cors -p 4179` and use `http://localhost:4179/bridge-browser.mjs` as the session asset override. Localhost is for local development only; a production HTTPS page may block mixed-content requests. Run a local Principia instance if necessary.

For a permanent public integration, publish a dependency-bundled browser entry in a subsequent Bridge release and pin that release and entry in the manifest. This patch does not modify the existing library build or npm package.

## Verify

```bash
node scripts/verify-principia-bridge.mjs
CHECK_DIR=$(mktemp -d)
npm install --prefix "$CHECK_DIR" --no-save --ignore-scripts @blcklab/bridge@1.1.0
node scripts/verify-principia-bridge.mjs "$CHECK_DIR/node_modules/@blcklab/bridge"
```

In Principia, verify native window open/close, dragging, theme switching, command results, history, autocomplete, async output and plugin registration. Screenshot Terminal Studio in full preview after the status and modules commands have rendered.

## Native window caveat

The public repository constructor passes `onChange: render` into `new Engine(...)`, and the engine calls its subscriber immediately. `render()` calls `context()`, which references the not-yet-initialized `engine` binding. This can cause a temporal-dead-zone error if the published bundle preserves this ordering. The default studio and theme gallery do not use this path. If Native Window throws, fix the upstream initialization order in a subsequent release; do not bypass the exception or alter the sandbox. The published archive could not be inspected here.
