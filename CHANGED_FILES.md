# @blcklab/bridge API refactor

This refactor removes old public names and keeps framework code behind framework subpath imports.

## Public imports

```ts
import { createBridge } from '@blcklab/bridge'
import Bridge from '@blcklab/bridge/vue'
import { Bridge } from '@blcklab/bridge/react'
import { createBridge } from '@blcklab/bridge/vanilla'
import { BridgeEngine } from '@blcklab/bridge/core'
```

## Changed files

- `src/index.ts` — root now exports only core and vanilla.
- `src/core/engine.ts` — exports `BridgeEngine`.
- `src/vanilla/index.ts` — clean vanilla entry.
- `src/vanilla/createBridge.ts` — DOM/vanilla mounting logic.
- `src/vanilla/types.ts` — `CreateBridgeOptions`, `BridgeInstance`, shared vanilla types.
- `src/vue/index.ts` — Vue-only entry.
- `src/vue/Bridge.ts` — Vue component build source.
- `src/vue/Bridge.vue` — Vue SFC source version.
- `src/vue/types.ts` — `BridgeProps` for Vue.
- `src/react/index.ts` — React-only entry.
- `src/react/Bridge.tsx` — React component.
- `src/react/types.ts` — `BridgeProps` for React.
- `package.json` — clean export map and `files: ["dist"]`.
- `tsup.config.ts` — ESM build entries for root/core/vue/react/vanilla.
- `README.md` — updated documentation and imports.
