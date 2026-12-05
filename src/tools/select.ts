import type { McpCommandMeta } from '../types.ts'

export interface ToolFilter {
  include?: string[]
  exclude?: string[]
  readOnly?: boolean
}

export function matches(path: string, name: string, patterns: string[]): boolean {
  return patterns.some(pattern => pattern === name || pattern === path || path.startsWith(`${pattern} `))
}

export function isSelected(
  path: string,
  name: string,
  mcp: McpCommandMeta | undefined,
  { include = [], exclude = [], readOnly }: ToolFilter,
): boolean {
  if (include.length > 0 && !matches(path, name, include)) return false
  if (readOnly && mcp?.readOnly !== true) return false
  return !matches(path, name, exclude)
}
