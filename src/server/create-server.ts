import type { Runner } from '../runners/runner.ts'
import type { Tool } from '../tools/create-tools.ts'
import type { McpOptions } from '../types.ts'
import type { CliModel } from 'clerc'
import { McpServer } from '@modelcontextprotocol/server'
import { toToolResult } from './tool-result.ts'

export async function createServer(
  model: CliModel,
  tools: Tool[],
  options: McpOptions,
  run: Runner,
): Promise<McpServer> {
  const instructions =
    typeof options.instructions === 'function'
      ? options.instructions(model)
      : (options.instructions ?? (model.meta.description || undefined))
  const server = new McpServer({ name: model.meta.name, version: model.meta.version }, { instructions })
  const maxOutput = options.maxOutput ?? 50_000

  for (const { name, title, description, annotations, meta, inputSchema, toArgv } of tools) {
    server.registerTool(name, { title, description, inputSchema, annotations, _meta: meta }, async (input, ctx) =>
      toToolResult(await run(toArgv(input), ctx.mcpReq.signal), maxOutput),
    )
  }
  await options.setup?.(server, model)

  return server
}
