# clerc-plugin-mcp

Turns a [clerc](https://clerc.so1ve.dev) 2 CLI into an [MCP](https://modelcontextprotocol.io) server. Every command becomes a tool that AI clients such as Claude Code, Cursor and Claude Desktop can call.

## Install

```bash
pnpm add clerc-plugin-mcp
```

## Usage

```ts
import { cli, command } from 'clerc'
import { mcpCommand } from 'clerc-plugin-mcp'

await cli({
  name: 'demo',
  version: '1.0.0',
  commands: [
    command('greet <name>', {
      description: 'Greet someone',
      flags: { shout: { type: Boolean, description: 'Uppercase the greeting' } },
      meta: { mcp: { readOnly: true } },
      run: ({ args, flags }) => {
        const greeting = `Hello, ${args.name}!`
        console.log(flags.shout ? greeting.toUpperCase() : greeting)
      },
    }),
    mcpCommand(),
  ],
}).runMain()
```

`demo mcp` starts the server over stdio. `demo mcp --print-config` prints the configuration to paste into your client:

```json
{
  "mcpServers": {
    "demo": {
      "command": "/usr/local/bin/node",
      "args": ["/path/to/demo.js", "mcp"]
    }
  }
}
```

Flags of `demo mcp`:

- `--http` serves Streamable HTTP on `127.0.0.1` instead, `--port` defaults to `3000`.
- `--cwd <dir>` sets the working directory of the commands.
- `--include` and `--exclude` pick commands, a name also covers its subcommands.
- `--read-only` keeps only the commands marked `readOnly`.

## Describe tools for AI

Tool names, descriptions and input schemas come from your command definitions. Add `meta.mcp` to a command, flag or arg (in `args`, keyed by name) to tell AI clients more than your CLI help does:

```ts
import * as z from 'zod'

command('deploy', {
  description: 'Deploy the app',
  flags: {
    env: { type: String, meta: { mcp: { schema: z.enum(['staging', 'production']) } } },
    token: { type: String, meta: { mcp: { enabled: false } } },
  },
  meta: {
    mcp: {
      name: 'deploy_app',
      description: 'Deploy the app. Build it with the build tool first.',
      destructive: true,
    },
  },
  run: () => {},
})
```

The command fields match clerc's own `@clerc/plugin-mcp`, so annotations written for it work here unchanged; `openWorld`, `meta` and `schema` are extras.

Built-in commands and commands with `hidden: true` are not exposed unless you set `meta.mcp.enabled: true`.

## Options

`mcpCommand(options)` accepts:

- `instructions` tells AI clients how to use the CLI; it defaults to the CLI description and can be a function receiving the `CliModel`.
- `exclude` hides commands you cannot annotate, such as those from other packages.
- `globalFlags: false` leaves global flags out of the tool inputs.
- `execute` runs each call in a child process with `CLERC_MCP=1` and `NO_COLOR=1` set. `'inline'` runs it in the server process instead, which is faster but breaks on `process.exit`. A function runs it your own way.
- `bin` and `env` set how that child process starts, `bin` defaults to the current runtime and script.
- `maxOutput` caps the characters returned per call, 50000 by default.
- `setup(server, model)` receives the `McpServer` and `CliModel` to register prompts, resources or extra tools.

## License

MIT
