export interface RunResult {
  stdout: string
  stderr: string
  exitCode: number | null
  signal?: NodeJS.Signals | null
}

export type Runner = (argv: string[], signal: AbortSignal) => Promise<RunResult>
