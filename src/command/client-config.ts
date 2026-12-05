import path from 'node:path'

export function clientConfig({
  name,
  bin,
  http,
  port,
  cwd,
  include,
  exclude,
  readOnly,
}: {
  name: string
  bin: string[]
  http: boolean
  port: number
  cwd: string | undefined
  include: string[]
  exclude: string[]
  readOnly: boolean
}): string {
  const args = [
    'mcp',
    ...(cwd === undefined ? [] : [`--cwd=${path.resolve(cwd)}`]),
    ...include.map(name => `--include=${name}`),
    ...exclude.map(name => `--exclude=${name}`),
    ...(readOnly ? ['--read-only'] : []),
  ]
  const server = http
    ? { type: 'http', url: `http://127.0.0.1:${port}/mcp` }
    : { command: bin[0], args: [...bin.slice(1), ...args] }

  return JSON.stringify({ mcpServers: { [name]: server } }, null, 2)
}
