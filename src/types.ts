import type { Runner } from './runners/runner.ts'
import type { McpServer } from '@modelcontextprotocol/server'
import type { CliModel } from 'clerc'
import type { ZodType } from 'zod'

export interface McpCommandMeta {
  /** Overrides the default visibility, which hides built-in and hidden commands */
  enabled?: boolean
  name?: string
  description?: string
  readOnly?: boolean
  destructive?: boolean
  idempotent?: boolean
  openWorld?: boolean
  meta?: Record<string, unknown>
}

export interface McpFieldMeta {
  enabled?: boolean
  schema?: ZodType
}

export interface McpOptions {
  instructions?: string | ((model: CliModel) => string)
  /** Commands to hide, a name also hides its subcommands. */
  exclude?: string[]
  globalFlags?: boolean
  /** Runs each tool call in a child process by default, `inline` runs it in the server process. */
  execute?: 'spawn' | 'inline' | Runner
  /** Command that launches this CLI for `spawn`, defaults to the current runtime and script. */
  bin?: string[]
  env?: Record<string, string>
  /** Maximum characters of command output returned to the client. */
  maxOutput?: number
  setup?: (server: McpServer, model: CliModel) => void | Promise<void>
}
