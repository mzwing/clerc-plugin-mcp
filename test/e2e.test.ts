import type { AddressInfo } from 'node:net'
import { execFile, spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { getDefaultEnvironment, StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { describe, expect, it } from 'vitest'
import { fixture, textOf } from './utils.ts'

const example = fileURLToPath(new URL('../examples/demo.ts', import.meta.url))

async function connectStdio(args: string[], env: Record<string, string> = {}): Promise<Client> {
  const client = new Client({ name: 'test', version: '0.0.0' })
  await client.connect(
    new StdioClientTransport({ command: process.execPath, args, env: { ...getDefaultEnvironment(), ...env } }),
  )
  return client
}

async function freePort(): Promise<number> {
  const server = createServer().listen(0, '127.0.0.1')
  await once(server, 'listening')
  const { port } = server.address() as AddressInfo
  server.close()
  return port
}

describe('stdio', () => {
  it('serves the example CLI', async () => {
    const client = await connectStdio([example, 'mcp'])
    const { tools } = await client.listTools()

    expect(tools.map(tool => tool.name)).toEqual(['greet', 'sum'])
    expect(await client.callTool({ name: 'greet', arguments: { name: 'Ada', shout: true, times: 2 } })).toEqual({
      content: [{ type: 'text', text: 'HELLO, ADA!\nHELLO, ADA!' }],
      isError: false,
    })

    const failed = await client.callTool({ name: 'sum', arguments: { numbers: [] } })
    expect(failed.isError).toBe(true)
    expect(textOf(failed)).toMatch(/missing required variadic argument '<numbers\.\.\.>'[\s\S]*\[exit code 2\]$/)
    await client.close()
  })

  it('keeps protocol messages out of inline command output', async () => {
    const client = await connectStdio([fixture, 'mcp'], { INLINE: '1' })
    const slow = client.callTool({ name: 'sleep', arguments: { ms: 300 } })
    const { tools } = await client.listTools()

    expect(tools.map(tool => tool.name)).toEqual(['echo', 'env', 'fail', 'sleep'])
    expect(textOf(await slow)).toBe('slept 300')
    await client.close()
  })

  it('prints a configuration that launches the same CLI', async () => {
    const { stdout } = await promisify(execFile)(process.execPath, [example, 'mcp', '--print-config'])

    expect(JSON.parse(stdout)).toEqual({ mcpServers: { demo: { command: process.execPath, args: [example, 'mcp'] } } })
  })
})

describe('http', () => {
  it('serves over Streamable HTTP and shuts down on SIGINT', async () => {
    const port = await freePort()
    const server = spawn(process.execPath, [example, 'mcp', '--http', `--port=${port}`], {
      stdio: ['ignore', 'ignore', 'pipe'],
    })
    await once(server.stderr, 'data')

    const client = new Client({ name: 'test', version: '0.0.0' })
    await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`)))
    expect(textOf(await client.callTool({ name: 'sum', arguments: { numbers: [1, 2, 3.5] } }))).toBe('6.5')
    await client.close()

    expect((await fetch(`http://127.0.0.1:${port}/other`)).status).toBe(404)
    server.kill('SIGINT')
    expect(await once(server, 'exit')).toEqual([0, null])
  })
})
