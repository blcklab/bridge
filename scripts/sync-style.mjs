import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const cssPath = new URL('../src/style.css', import.meta.url)
const tsPath = new URL('../src/style.ts', import.meta.url)

const css = await readFile(cssPath, 'utf8')
if (css.includes('`') || css.includes('${')) {
  throw new Error('src/style.css contains template-literal syntax that must be escaped before syncing.')
}

const source = `// Generated from src/style.css by scripts/sync-style.mjs.\n// Edit src/style.css, then run npm run sync:styles.\nexport const bridgeCSS = String.raw\`${css}\`\n\nlet bridgeStylesInjected = false\n\nexport function injectBridgeStyles(): HTMLStyleElement | null {\n  if (typeof document === 'undefined') return null\n\n  const existing = document.getElementById('blcklab-bridge-styles') as HTMLStyleElement | null\n  if (existing) {\n    bridgeStylesInjected = true\n    return existing\n  }\n\n  if (bridgeStylesInjected) return null\n\n  const style = document.createElement('style')\n  style.id = 'blcklab-bridge-styles'\n  style.textContent = bridgeCSS\n  document.head.appendChild(style)\n  bridgeStylesInjected = true\n\n  return style\n}\n`

await writeFile(tsPath, source)
console.log(`Synced ${cssPath.pathname.replace(root, '')} -> ${tsPath.pathname.replace(root, '')}`)
