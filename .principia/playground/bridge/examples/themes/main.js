function requireElement(name) {
  const element = document.getElementById(`bridge-${name}`);

  if (!element) {
    throw new Error(`Missing Bridge Playground element: ${name}`);
  }

  return element;
}

export function run({ module }) {
  const { bridgeThemes, toCssVars } = module;
  const select = requireElement('theme');
  const preview = requireElement('theme-preview');
  const tokens = requireElement('theme-tokens');
  const listeners = new AbortController();

  for (const name of Object.keys(bridgeThemes)) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    select.append(option);
  }

  select.value = 'ocean-glass';

  function render() {
    const variables = toCssVars({}, select.value);

    // Apply the package's real CSS variables to an isolated preview surface.
    preview.removeAttribute('style');
    for (const [name, value] of Object.entries(variables)) {
      preview.style.setProperty(name, value);
    }

    tokens.textContent = Object.entries(variables)
      .map(([name, value]) => `${name}: ${value};`)
      .join('\n');
  }

  select.addEventListener('change', render, { signal: listeners.signal });
  render();

  return () => listeners.abort();
}
