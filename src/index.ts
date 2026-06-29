export * from './core/index.js'

export { default as vueBridge } from './vue/index.js'
export { default as vueBridgeComponent } from './vue/index.js'

export { BridgeCLI as reactBridge } from './react/index.js'
export { default as reactBridgeComponent } from './react/index.js'

export { createBridge } from './vanilla/index.js'

export type { BridgeCLIProps as ReactBridgeProps } from './react/index.js'
export type { CreateBridgeOptions } from './vanilla/index.js'
