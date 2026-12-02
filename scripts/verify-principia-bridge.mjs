import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const manifest = JSON.parse(await readFile('.principia/playground.json', 'utf8'));
const plugin = manifest.plugins[0];
assert.equal(plugin.asset.version, '1.1.1');
assert.equal(plugin.asset.path, 'dist/browser/index.js');

for (const example of plugin.examples) {
  const folder = `${plugin.examplesRoot}/${example.id}`;
  const html = await readFile(`${folder}/index.html`, 'utf8');
  const source = await readFile(`${folder}/main.js`, 'utf8');
  const css = await readFile(`${folder}/style.css`, 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => id.startsWith('bridge-')));
  for (const [, name] of source.matchAll(/requireElement\('([^']+)'\)/g)) {
    assert.ok(ids.includes(`bridge-${name}`), `${example.id}: missing ${name}`);
  }
  assert.ok(!/@import\b|url\s*\(/i.test(css));
  const check = spawnSync(process.execPath, ['--input-type=module', '--check'], {
    input: source,
    encoding: 'utf8',
  });
  assert.equal(check.status, 0, check.stderr);
  console.log(`PASS ${example.id}: syntax and DOM contract`);
}

const packageDirectory = process.argv[2];
if (!packageDirectory) {
  console.log('Static checks only. Supply the installed npm package directory for API checks.');
  process.exit(0);
}

const root = resolve(packageDirectory);
const metadata = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
assert.equal(metadata.version, '1.1.1');
const bundlePath = resolve(root, plugin.asset.path);
const bundle = await readFile(bundlePath, 'utf8');

// A standalone browser entry must not have any static ESM dependencies.
const { SourceTextModule } = await import('node:vm');
assert.equal(typeof SourceTextModule, 'function', 'Run Node with --experimental-vm-modules');
const compiled = new SourceTextModule(bundle);
assert.deepEqual(compiled.dependencySpecifiers, [], 'Browser bundle must be self-contained');
const { BridgeEngine, createBridge, bridgeThemes, toCssVars } = await import(pathToFileURL(bundlePath).href);
assert.equal(typeof createBridge, 'function');
assert.equal(Object.keys(bridgeThemes).length, 14);
assert.ok(toCssVars({}, 'emerald-glass')['--bridge-bg']);
const engine = new BridgeEngine({
  commands: [{ name: 'greet', aliases: ['hello'], action: ([name]) => `Hello ${name}` }],
});
try {
  await engine.run('hello "Ada Lovelace"');
  assert.ok(engine.getState().output.some((line) => line.text === 'Hello Ada Lovelace'));
  engine.setInput('gre');
  engine.autocomplete();
  assert.equal(engine.getState().input, 'greet');
  engine.navigateHistory('up');
  assert.equal(engine.getState().input, 'hello "Ada Lovelace"');
  engine.addCommand({ name: 'probe', action: () => 'ready' });
  await engine.run('probe');
  assert.ok(engine.getState().output.some((line) => line.text === 'ready'));
  engine.removeCommand('probe');
  assert.ok(!engine.commands.some((command) => command.name === 'probe'));
  console.log('PASS published Bridge engine API');
} finally {
  engine.destroy();
}
