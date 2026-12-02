function requireElement(name) {
  const element = document.getElementById(`bridge-${name}`);

  if (!element) {
    throw new Error(`Missing Bridge Playground element: ${name}`);
  }

  return element;
}

export function run({ module }) {
  const { createBridge } = module;
  const listeners = new AbortController();

  const modules = [
    { name: 'renderer', state: 'ready', version: '0.8' },
    { name: 'world', state: 'ready', version: '0.9' },
    { name: 'telemetry', state: 'standby', version: '1.0' },
  ];

  const commands = [
    {
      name: 'status',
      aliases: ['health'],
      description: 'Inspect the local demonstration workspace',
      action: () => [
        { text: 'WORKSPACE / LOCAL SIMULATION', color: '#b7dfc8' },
        '3 modules registered · 2 ready · 1 standby',
        'No network requests or shell execution.',
      ],
    },
    {
      name: 'modules',
      description: 'List the demonstration modules',
      action: () => modules.map(({ name, state, version }) => ({
        text: `${name.padEnd(14)} ${state.padEnd(10)} v${version}`,
        color: state === 'ready' ? '#86d5ac' : '#e1c18b',
      })),
    },
    {
      name: 'inspect',
      description: 'Inspect a module by name',
      action: ([name]) => {
        const item = modules.find((entry) => entry.name === name);

        if (!item) {
          throw new Error('Usage: inspect renderer | world | telemetry');
        }

        return JSON.stringify(item, null, 2);
      },
    },
  ];

  const terminal = createBridge({
    name: 'BRIDGE',
    themePreset: 'emerald-glass',
    colors: ['#b7dfc8', '#76bb9e', '#d9c28a'],
    width: 'min(90vw, 720px)',
    position: 'center',
    prompt: 'workspace >',
    commands,
    welcome: [
      'Application command interface / local demonstration',
      'Type help to discover commands.',
    ],
    draggable: true,
    autoFocus: false,
  });

  const actions = {
    open: terminal.open,
    close: terminal.close,
    minimize: terminal.minimize,
    fullscreen: terminal.toggleFullscreen,
  };

  for (const [name, action] of Object.entries(actions)) {
    requireElement(name).addEventListener('click', action, {
      signal: listeners.signal,
    });
  }

  terminal.open();
  void terminal.engine.run('status');
  void terminal.engine.run('modules');

  return () => {
    listeners.abort();
    terminal.close();
    terminal.destroy();
  };
}
