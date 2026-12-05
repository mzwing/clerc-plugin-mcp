import type { McpOptions } from '../types.ts'
import type { McpServer } from '@modelcontextprotocol/server'
import type { Command } from 'clerc'
import process from 'node:process'
import { command } from 'clerc'
import { createRunner } from '../runners/create-runner.ts'
import { createServer } from '../server/create-server.ts'
import { createTools } from '../tools/create-tools.ts'
import { http } from '../transports/http.ts'
import { stdio } from '../transports/stdio.ts'
import { clientConfig } from './client-config.ts'
import { defaultBin } from './default-bin.ts'

export function mcpCommand(options: McpOptions = {}): Command {
  return command('mcp', {
    description: 'Start an MCP server that exposes the commands as tools',
    flags: {
      http: { type: Boolean, description: 'Serve over Streamable HTTP instead of stdio' },
      port: { type: Number, default: 3000, description: 'Port to listen on with --http' },
      cwd: { type: String, description: 'Working directory for the commands' },
      include: {
        type: String,
        multiple: true,
        delimiter: ',',
        description: 'Only expose these commands and their subcommands',
      },
      exclude: {
        type: String,
        multiple: true,
        delimiter: ',',
        description: 'Hide these commands and their subcommands',
      },
      readOnly: { type: Boolean, description: 'Only expose commands annotated as read-only' },
      printConfig: { type: Boolean, description: 'Print the MCP client configuration' },
    },
    meta: { mcp: { enabled: false } },
    run: async ({ flags, model, run }) => {
      const bin = options.bin ?? defaultBin()
      const { include, exclude } = flags

      if (flags.printConfig) {
        console.log(
          clientConfig({
            name: model.meta.name,
            bin,
            http: flags.http,
            port: flags.port,
            cwd: flags.cwd,
            include,
            exclude,
            readOnly: flags.readOnly,
          }),
        )
        return
      }

      if (flags.cwd !== undefined) process.chdir(flags.cwd)
      const tools = createTools(model, options, { include, exclude, readOnly: flags.readOnly })
      const runner = createRunner(options, bin, run)
      const factory = async (): Promise<McpServer> => createServer(model, tools, options, runner)
      await (flags.http ? http(factory, flags.port) : stdio(factory))
    },
  })
}
