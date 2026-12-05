import type { McpCommandMeta, McpFieldMeta } from './types.ts'

declare module 'clerc' {
  interface CommandCustomMeta {
    mcp?: McpCommandMeta
  }
  interface FlagCustomMeta {
    mcp?: McpFieldMeta
  }
  interface ArgCustomMeta {
    mcp?: McpFieldMeta
  }
}

export { mcpCommand } from './command/mcp-command.ts'
export type { Runner, RunResult } from './runners/runner.ts'
export type { McpCommandMeta, McpFieldMeta, McpOptions } from './types.ts'
