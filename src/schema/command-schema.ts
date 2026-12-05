import type { Input } from './argv.ts'
import type { CommandNode, FlagDescriptor } from 'clerc'
import * as z from 'zod'
import { flagArgs, positionalArgs } from './argv.ts'
import { argField, flagField, isExposed } from './fields.ts'

export interface CommandSchema {
  inputSchema: z.ZodObject
  toArgv: (input: Input) => string[]
}

export function commandSchema(node: CommandNode, flags: readonly FlagDescriptor[]): CommandSchema {
  const shape: Record<string, z.ZodType> = {}
  const define = (name: string, schema: z.ZodType): void => {
    if (name in shape) throw new Error(`Command "${node.fullPath.join(' ')}" defines "${name}" more than once`)
    shape[name] = schema
  }

  for (const arg of node.args) {
    if (isExposed(arg)) define(arg.name, argField(arg))
  }

  const visibleFlags = flags.filter(flag => flag.meta?.mcp?.enabled ?? !flag.hidden)
  for (const flag of visibleFlags) define(flag.name, flagField(flag))

  const mainArgs = node.args.filter(arg => !arg.afterDoubleDash)
  const afterArgs = node.args.filter(arg => arg.afterDoubleDash)
  const hasAfterArgs = afterArgs.length > 0
  const passesRest = node.command?.stopParsing !== undefined
  if (passesRest) define('rest', z.array(z.string()).optional().describe('Extra arguments passed through verbatim'))

  return {
    inputSchema: z.strictObject(shape),
    toArgv: input => {
      const main = positionalArgs(mainArgs, input, hasAfterArgs)
      const after = positionalArgs(afterArgs, input, false)
      const needsSeparator =
        !hasAfterArgs &&
        (main.some(value => value.startsWith('-')) ||
          (main.length > 0 && (node.children.has(main[0]) || node.aliasIndex.has(main[0]))))
      return [
        ...node.fullPath,
        ...visibleFlags.flatMap(flag => flagArgs(flag, input[flag.name])),
        ...(needsSeparator ? ['--'] : []),
        ...main,
        ...(after.length > 0 ? ['--', ...after] : []),
        ...(passesRest ? ((input.rest as string[] | undefined) ?? []) : []),
      ]
    },
  }
}
