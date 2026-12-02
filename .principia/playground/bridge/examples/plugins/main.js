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

  const plugins = [{
    name: 'diagnostics',
    setup(cli) {
      cli.addCommand({
        name: 'ping',
        description: 'Respond from a registered plugin',
        action: () => 'pong / diagnostics plugin',
      });

      return () => cli.removeCommand('ping');
    },
  }];
  const commands = [
    {
      name: 'register',
      description: 'Register a command at runtime',
      action: (args, cli) => {
        cli.addCommand({
          name: 'probe',
          description: 'A dynamically registered command',
          action: () => 'Probe online.',
        });
        return 'Registered probe. Try it now.';
      },
    },
    {
      name: 'unregister',
      description: 'Remove the dynamic command',
      action: (args, cli) => {
        cli.removeCommand('probe');
        return 'Removed probe.';
      },
    },
  ];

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
    "example-one": "ping",
    "example-two": "register",
    "example-three": "unregister",
  };

  for (const [name, command] of Object.entries(shortcuts)) {
    requireElement(name).addEventListener('click', () => void execute(command), {
      signal: listeners.signal,
    });
  }

  return () => {
    disposed = true;
    listeners.abort();
    unsubscribe();
    for (const cleanup of eventCleanups) cleanup();
    engine.destroy();
  };
}
