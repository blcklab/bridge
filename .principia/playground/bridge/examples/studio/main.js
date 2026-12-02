function requireElement(name) {
  const element = document.getElementById(`bridge-${name}`);

  if (!element) {
    throw new Error(`Missing Bridge Playground element: ${name}`);
  }

  return element;
}

export function run({ module }) {
  const { BridgeEngine } = module;
  const listeners = new AbortController();
  const input = requireElement('input');
  const output = requireElement('output');
  const events = requireElement('events');
  const runButton = requireElement('run');
  const recentEvents = [];
  let disposed = false;
  let busy = false;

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
  const plugins = [];

  const engine = new BridgeEngine({
    name: 'BRIDGE',
    prompt: 'lab >',
    colors: ['#b7dfc8', '#76bb9e', '#d9c28a'],
    maxOutput: 150,
    commands,
    plugins,
    welcome: 'Interactive command engine / type help',
  });

  function render(state) {
    const fragment = document.createDocumentFragment();

    // Render untrusted command output as text, never as HTML.
    for (const line of [...state.headers, ...state.output]) {
      const row = document.createElement('div');

      if (line.spans) {
        for (const part of line.spans) {
          const span = document.createElement('span');
          span.textContent = part.text;
          span.style.color = part.color ?? '';
          row.append(span);
        }
      } else {
        row.textContent = line.text ?? '';
        row.style.color = line.color ?? '';
      }

      fragment.append(row);
    }

    output.replaceChildren(fragment);
    output.scrollTop = output.scrollHeight;
    if (input.value !== state.input) input.value = state.input;
    requireElement('prompt').textContent = state.prompt;
    requireElement('suggestion').textContent = state.suggestion
      ? `Completion: ${state.input}${state.suggestion}`
      : '';
    requireElement('count').textContent = String(engine.commands.length);
    requireElement('history-count').textContent = String(engine.history.length);
    requireElement('activity').textContent = busy ? 'Running' : 'Ready';
  }

  const unsubscribe = engine.subscribe(render);
  const eventCleanups = ['command:start', 'command:end', 'command:error'].map((name) => {
    return engine.on(name, (event) => {
      recentEvents.unshift(`${name} / ${event.name}`);
      events.textContent = recentEvents.slice(0, 10).join('\n');
    });
  });

  async function execute(command = input.value) {
    if (disposed || busy || !command.trim()) return;

    busy = true;
    runButton.disabled = true;
    engine.setInput('');

    try {
      await engine.run(command);
    } finally {
      busy = false;
      if (!disposed) {
        runButton.disabled = false;
        render(engine.getState());
      }
    }
  }

  input.addEventListener('input', () => engine.setInput(input.value), {
    signal: listeners.signal,
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      void execute();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      engine.navigateHistory(event.key === 'ArrowUp' ? 'up' : 'down');
    } else if (event.key === 'Tab' && engine.getState().suggestion) {
      event.preventDefault();
      engine.autocomplete();
    }
  }, { signal: listeners.signal });

  runButton.addEventListener('click', () => void execute(), {
    signal: listeners.signal,
  });

  const shortcuts = {
    'example-one': 'status',
    'example-two': 'modules',
    'example-three': 'inspect renderer',
  };

  for (const [name, command] of Object.entries(shortcuts)) {
    requireElement(name).addEventListener('click', () => void execute(command), {
      signal: listeners.signal,
    });
  }

  // Populate the initial screenshot with actual command results.
  void (async () => {
    await execute('status');
    if (!disposed) await execute('modules');
  })();

  return () => {
    disposed = true;
    listeners.abort();
    unsubscribe();
    for (const cleanup of eventCleanups) cleanup();
    engine.destroy();
  };
}
