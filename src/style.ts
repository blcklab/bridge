// Generated from src/style.css by scripts/sync-style.mjs.
// Edit src/style.css, then run npm run sync:styles.
export const bridgeCSS = String.raw`.bridge-overlay {
  z-index: var(--bridge-z-index, 50);
  display: block;
  opacity: 0;
  visibility: hidden;
  background: transparent;
  backdrop-filter: none;
  transition: opacity 150ms ease, visibility 0s linear 150ms;
}

.bridge-overlay--ready {
  opacity: 1;
  visibility: visible;
  transition-delay: 0s;
}

.bridge-overlay--positioned {
  position: fixed;
  inset: 0;
  display: block;
  padding: 0;
  pointer-events: none;
}

.bridge-overlay--interactive {
  pointer-events: auto;
}

.bridge-overlay--visible {
  background: var(--bridge-overlay, rgba(0, 0, 0, 0.45));
  backdrop-filter: blur(var(--bridge-overlay-blur, 4px));
}

.bridge-overlay--layout {
  display: flex;
  padding: 1rem;
  pointer-events: auto;
}

.bridge-overlay--layout.bridge-position--center,
.bridge-overlay--layout.bridge-position--middle {
  align-items: center;
  justify-content: center;
}

.bridge-overlay--layout.bridge-position--top {
  align-items: flex-start;
  justify-content: center;
}

.bridge-overlay--layout.bridge-position--bottom {
  align-items: flex-end;
  justify-content: center;
}

.bridge-overlay--layout.bridge-position--left {
  align-items: center;
  justify-content: flex-start;
}

.bridge-overlay--layout.bridge-position--right {
  align-items: center;
  justify-content: flex-end;
}

.bridge-overlay--layout.bridge-position--top-left {
  align-items: flex-start;
  justify-content: flex-start;
}

.bridge-overlay--layout.bridge-position--top-right {
  align-items: flex-start;
  justify-content: flex-end;
}

.bridge-overlay--layout.bridge-position--bottom-left {
  align-items: flex-end;
  justify-content: flex-start;
}

.bridge-overlay--layout.bridge-position--bottom-right {
  align-items: flex-end;
  justify-content: flex-end;
}

.bridge-terminal {
  box-sizing: border-box;
  position: relative;
  width: var(--bridge-width, min(92vw, 56rem));
  height: min(36rem, calc(100dvh - 2rem));
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--bridge-radius, 1rem);
  border: 1px solid var(--bridge-border, rgba(255, 255, 255, 0.12));
  background: color-mix(in srgb, var(--bridge-bg, rgba(9, 10, 14, 0.88)) var(--bridge-bg-visibility, 100%), transparent);
  background-image: var(--bridge-glow, none);
  background-blend-mode: overlay;
  color: var(--bridge-text, #e5e7eb);
  box-shadow: var(--bridge-shadow, 0 24px 80px rgba(0, 0, 0, 0.72));
  backdrop-filter: blur(var(--bridge-terminal-blur, 24px)) saturate(var(--bridge-terminal-saturation, 140%));
  -webkit-backdrop-filter: blur(var(--bridge-terminal-blur, 24px)) saturate(var(--bridge-terminal-saturation, 140%));
  font-family: var(--bridge-font, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);
  pointer-events: auto;
  animation: bridge-fade-in 150ms ease;
}

.bridge-terminal--freedom {
  position: fixed;
  margin: 0;
  flex: none;
}

.bridge-titlebar {
  min-height: 44px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  border-bottom: 1px solid var(--bridge-border, rgba(255, 255, 255, 0.12));
  user-select: none;
}

.bridge-dots {
  display: flex;
  gap: 0.375rem;
  align-items: center;
}

.bridge-dot {
  appearance: none;
  width: 0.75rem;
  height: 0.75rem;
  display: inline-flex;
  border-radius: 999px;
  border: 0;
  padding: 0;
  flex: 0 0 auto;
  background: var(--bridge-muted, rgba(229, 231, 235, 0.45));
}

.bridge-dot--close { background: #ff5f57; cursor: pointer; }
.bridge-dot--minimize { background: #ffbd2e; cursor: pointer; }
.bridge-dot--maximize { background: #28c840; cursor: pointer; }

.bridge-terminal--fullscreen {
  position: fixed !important;
  inset: 1rem !important;
  width: auto !important;
  height: auto !important;
  max-height: none !important;
  min-height: 0 !important;
  transform: none !important;
}

.bridge-title {
  color: var(--bridge-muted, rgba(229, 231, 235, 0.45));
  font-size: 0.75rem;
  line-height: 1;
}

.bridge-output {
  flex: 1;
  overflow: auto;
  overflow-x: hidden;
  padding: 1.25rem 1.5rem;
  container-type: inline-size;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--bridge-text, #fff) 20%, transparent) transparent;
}

.bridge-output::-webkit-scrollbar { width: 4px; }
.bridge-output::-webkit-scrollbar-track { background: transparent; }
.bridge-output::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: color-mix(in srgb, var(--bridge-text, #fff) 20%, transparent);
}

.bridge-line {
  min-height: 1.35em;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 0.8125rem;
  line-height: 1.6;
}

/* The built-in help list only. The command* BridgeTheme keys override these defaults. */
.bridge-line--command {
  box-sizing: border-box;
  width: 100%;
  margin: 0.28rem 0;
  padding: 0.55rem 0.85rem;
  border: 1px solid var(
    --bridge-command-border,
    color-mix(in srgb, var(--bridge-text, #e5e7eb) 14%, transparent)
  );
  border-radius: var(--bridge-command-radius, 0.6rem);
  background: var(--bridge-command-bg, rgba(5, 9, 20, 0.28));
  color: var(--bridge-command-text, var(--bridge-text, #e5e7eb));
  font-size: 0.8rem;
  line-height: 1.5;
}

.bridge-line--logo {
  display: block;
  max-width: 100%;
  white-space: pre;
  overflow: hidden;
  text-overflow: clip;
  font-size: clamp(0.5rem, 1.75cqw, 0.8125rem);
  line-height: 1.12;
  letter-spacing: -0.02em;
}

@supports not (font-size: 1cqw) {
  .bridge-line--logo {
    font-size: clamp(0.5rem, 1.8vw, 0.8125rem);
  }
}

.bridge-inputbar {
  min-height: 52px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1.5rem;
  border-top: 1px solid var(--bridge-border, rgba(255, 255, 255, 0.12));
}

.bridge-prompt {
  color: var(--bridge-prompt, #4ade80);
  white-space: nowrap;
  font-size: 0.8125rem;
}

.bridge-input-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
}

.bridge-input,
.bridge-ghost {
  width: 100%;
  font: inherit;
  font-size: 0.8125rem;
  line-height: 1.5;
  letter-spacing: inherit;
}

.bridge-input {
  position: relative;
  z-index: 1;
  border: 0;
  outline: 0;
  padding: 0;
  color: var(--bridge-text, #e5e7eb);
  background: transparent;
  caret-color: var(--bridge-caret, var(--bridge-accent, #8b5cf6));
  text-shadow: none;
  -webkit-text-fill-color: var(--bridge-text, #e5e7eb);
}

.bridge-ghost {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  color: var(--bridge-muted, rgba(229, 231, 235, 0.45));
  opacity: 0.58;
  white-space: pre;
  text-shadow: none;
}

.bridge-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@keyframes bridge-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes bridge-slide-in {
  from { opacity: 0; transform: translateY(6px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

@media (max-width: 640px) {
  .bridge-overlay--layout {
    padding: 0.75rem;
  }

  .bridge-terminal {
    width: min(100%, var(--bridge-width, 100%));
    height: min(36rem, calc(100dvh - 1.5rem));
    min-height: 0;
  }

  .bridge-terminal--fullscreen {
    inset: 0.75rem !important;
    width: auto !important;
    height: auto !important;
    max-height: none !important;
  }

  .bridge-overlay--layout.bridge-position--left,
  .bridge-overlay--layout.bridge-position--right,
  .bridge-overlay--layout.bridge-position--top-left,
  .bridge-overlay--layout.bridge-position--top-right,
  .bridge-overlay--layout.bridge-position--bottom-left,
  .bridge-overlay--layout.bridge-position--bottom-right {
    justify-content: center;
  }

  .bridge-output {
    padding: 1rem;
  }

  .bridge-line--logo {
    font-size: clamp(0.42rem, 2.25cqw, 0.62rem);
    line-height: 1.08;
    letter-spacing: -0.04em;
  }

  .bridge-inputbar {
    padding: 0 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bridge-overlay,
  .bridge-terminal {
    animation: none;
  }
}
`

let bridgeStylesInjected = false

export function injectBridgeStyles(): HTMLStyleElement | null {
  if (typeof document === 'undefined') return null

  const existing = document.getElementById('blcklab-bridge-styles') as HTMLStyleElement | null
  if (existing) {
    bridgeStylesInjected = true
    return existing
  }

  if (bridgeStylesInjected) return null

  const style = document.createElement('style')
  style.id = 'blcklab-bridge-styles'
  style.textContent = bridgeCSS
  document.head.appendChild(style)
  bridgeStylesInjected = true

  return style
}
