import type { McpOptions } from '../../src/index.ts'
import type { Cli } from 'clerc'
import { command } from 'clerc'
import { describe, expect, it } from 'vitest'
import { createTools } from '../../src/tools/create-tools.ts'
import { createCli } from '../utils.ts'

function namesOf(cli: Cli, options: McpOptions = {}, filter = {}): string[] {
  return createTools(cli.buildModel(), options, filter).map(tool => tool.name)
}

describe('createTools', () => {
  it('exposes visible commands sorted by name', () => {
    expect(namesOf(createCli())).toEqual(['custom', 'demo', 'echo', 'fail', 'remote_add'])
  })

  it('applies plugin and user filters', () => {
    const cli = createCli()

    expect(namesOf(cli, { exclude: ['remote'] })).toEqual(['custom', 'demo', 'echo', 'fail'])
    expect(namesOf(cli, {}, { include: ['remote', 'echo'] })).toEqual(['echo', 'remote_add'])
    expect(namesOf(cli, {}, { include: ['remote_add'] })).toEqual(['remote_add'])
    expect(namesOf(cli, {}, { exclude: ['fail', 'demo'] })).toEqual(['custom', 'echo', 'remote_add'])
    expect(namesOf(cli, {}, { readOnly: true })).toEqual(['echo'])
  })

  it('can leave global flags out', () => {
    const [tool] = createTools(createCli().buildModel(), { globalFlags: false }, { include: ['echo'] })

    expect(tool?.inputSchema.shape).not.toHaveProperty('verbose')
  })

  it('rejects invalid and duplicate tool names', () => {
    expect(() =>
      namesOf(createCli({}, [command('other', { meta: { mcp: { name: 'echo' } }, run: () => {} })])),
    ).toThrow('Duplicate MCP tool name "echo"')
    expect(() =>
      namesOf(createCli({}, [command('other', { meta: { mcp: { name: 'has space' } }, run: () => {} })])),
    ).toThrow('Invalid MCP tool name "has space"')
  })
})
