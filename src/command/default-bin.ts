import process from 'node:process'

const parentOnlyArgs = /^--(?:inspect|watch)/

export function defaultBin(): string[] {
  const [, script] = process.argv
  const execArgv = process.execArgv.filter(arg => !parentOnlyArgs.test(arg))

  return script && script !== process.execPath ? [process.execPath, ...execArgv, script] : [process.execPath]
}
