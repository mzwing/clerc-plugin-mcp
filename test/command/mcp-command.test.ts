import path from 'node:path'
import process from 'node:process'
import { describe, expect, it, vi } from 'vitest'
import { createCli } from '../utils.ts'

describe('mcp command', () => {
  async function printConfig(argv: string[]): Promise<unknown> {
    const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true)
    await createCli({ bin: ['node', 'cli.js'] }).run(['mcp', '--print-config', ...argv])
    const [[output]] = write.mock.calls
    write.mockRestore()
    return JSON.parse(String(output))
  }

  it('prints the stdio client configuration', async () => {
    expect(await printConfig(['--cwd=test', '--include=echo,remote', '--read-only'])).toEqual({
      mcpServers: {
        demo: {
          command: 'node',
          args: ['cli.js', 'mcp', `--cwd=${path.resolve('test')}`, '--include=echo', '--include=remote', '--read-only'],
        },
      },
    })
  })

  it('prints the HTTP client configuration', async () => {
    expect(await printConfig(['--http', '--port=4000'])).toEqual({
      mcpServers: { demo: { type: 'http', url: 'http://127.0.0.1:4000/mcp' } },
    })
  })
})
