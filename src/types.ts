export interface RepoFile {
  path: string;
  name: string;
  content: string;
  language: string;
  bytes: number;
}

export interface GitCommit {
  hash: string;
  message: string;
  author: string;
  date: string;
}

export interface RepoPayload {
  name: string;
  branch: string;
  standard: string;
  compiler: string;
  files: RepoFile[];
  commits: GitCommit[];
}

export interface CompileRunResult {
  compiled: boolean;
  compilerCommand: string;
  compilerOutput: string;
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
}
