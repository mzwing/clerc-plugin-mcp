import type { CommandSchema } from '../schema/command-schema.ts'
import type { McpOptions } from '../types.ts'
import type { ToolFilter } from './select.ts'
import type { ToolAnnotations } from '@modelcontextprotocol/server'
import type { CliModel } from 'clerc'
import { getCommandFlags } from 'clerc'
import { commandSchema } from '../schema/command-schema.ts'
import { toAnnotations } from './annotations.ts'
import { isSelected, matches } from './select.ts'

export interface Tool extends CommandSchema {
  name: string
  title: string
  description: string
  annotations?: ToolAnnotations
  meta?: Record<string, unknown>
}

const toolName = /^[\w-]{1,128}$/

export function createTools(model: CliModel, options: McpOptions, filter: ToolFilter = {}): Tool[] {
  const tools = new Map<string, Tool>()
  for (const node of model.tree.walkCommands()) {
    const { command } = node
    if (!command.run) continue
    const path = node.fullPath.join(' ')
    const title = [model.meta.name, ...node.fullPath].join(' ')
    const mcp = command.meta?.mcp
    const name = mcp?.name ?? (path || model.meta.name).replaceAll(/[^\w-]+/g, '_')
    const exposed = mcp?.enabled ?? (!command.hidden && !command.builtin && !matches(path, name, options.exclude ?? []))
    if (!exposed || !isSelected(path, name, mcp, filter)) continue
    if (!toolName.test(name)) throw new Error(`Invalid MCP tool name "${name}" for command "${title}"`)
    if (tools.has(name)) throw new Error(`Duplicate MCP tool name "${name}", set mcp.name on one of the commands`)
    tools.set(name, {
      name,
      title,
      description: mcp?.description ?? command.description ?? title,
      annotations: toAnnotations(mcp),
      meta: mcp?.meta,
      ...commandSchema(node, options.globalFlags === false ? node.localFlags : getCommandFlags(model, node)),
    })
  }

  return [...tools.values()].sort((a, b) => (a.name < b.name ? -1 : 1))
}
