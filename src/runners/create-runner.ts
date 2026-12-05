import type { McpOptions } from '../types.ts'
import type { Runner } from './runner.ts'
import type { CliContext } from 'clerc'
import { inlineRunner } from './inline.ts'
import { spawnRunner } from './spawn.ts'

export function createRunner(options: McpOptions, bin: string[], run: CliContext['run']): Runner {
  if (typeof options.execute === 'function') return options.execute
  if (options.execute === 'inline') return inlineRunner(run)
  return spawnRunner(bin, options.env)
}
