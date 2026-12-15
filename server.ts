import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import JSZip from 'jszip';

const execFileAsync = promisify(execFile);

const ROOT_DIR = process.cwd();
const REPO_DIR = path.join(ROOT_DIR, 'repo');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = 3000;

interface RepoFile {
  path: string;
  name: string;
  content: string;
  language: string;
  bytes: number;
}

interface GitCommit {
  hash: string;
  message: string;
  author: string;
  date: string;
}

function detectLanguage(filePath: string): string {
  if (filePath.endsWith('.c')) return 'c';
  if (filePath.endsWith('.h')) return 'c-header';
  if (filePath.endsWith('.md')) return 'markdown';
  if (filePath.endsWith('.yml') || filePath.endsWith('.yaml')) return 'yaml';
  if (filePath === 'Makefile') return 'makefile';
  if (filePath.endsWith('.txt')) return 'text';
  return 'text';
}

async function collectRepoFiles(dir: string, baseDir = dir): Promise<RepoFile[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: RepoFile[] = [];

  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'build') {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      const nested = await collectRepoFiles(fullPath, baseDir);
      files.push(...nested);
    } else if (entry.isFile()) {
      const content = await fs.readFile(fullPath, 'utf8');
      files.push({
        path: relPath,
        name: entry.name,
        content,
        language: detectLanguage(relPath),
        bytes: Buffer.byteLength(content, 'utf8'),
      });
    }
  }

  files.sort((a, b) => a.path.localeCompare(b.path));
  return files;
}

async function getGitCommits(): Promise<GitCommit[]> {
  try {
    const { stdout } = await execFileAsync(
      'git',
      ['-C', REPO_DIR, 'log', '--format=%h|%s|%an|%ad', '--date=short', '-n', '10'],
      { timeout: 3000 }
    );
    return stdout
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [hash, message, author, date] = line.split('|');
        return { hash, message, author, date };
      });
  } catch {
    return [];
  }
}

const EDITABLE_SANDBOX_FILES = new Set([
  'src/main.c',
  'src/ledger.c',
  'include/grade_ledger.h',
  'tests/test_ledger.c',
  'data/sample_students.txt',
]);

async function createSandboxRepo(overrides?: Record<string, string>): Promise<string> {
  const sandboxDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cs101-c-lab-'));
  const files = await collectRepoFiles(REPO_DIR);

  for (const file of files) {
    const targetPath = path.join(sandboxDir, file.path);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    const nextContent =
      overrides && EDITABLE_SANDBOX_FILES.has(file.path) && typeof overrides[file.path] === 'string'
        ? overrides[file.path]
        : file.content;
    await fs.writeFile(targetPath, nextContent, 'utf8');
  }

  await fs.mkdir(path.join(sandboxDir, 'build'), { recursive: true });
  return sandboxDir;
}

function runBinaryWithStdin(
  binaryPath: string,
  cwd: string,
  stdinText: string
): Promise<{ exitCode: number; stdout: string; stderr: string; timedOut: boolean }> {
  return new Promise((resolve) => {
    const child = spawn(binaryPath, [], { cwd, stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const MAX_BYTES = 64 * 1024;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, 3000);

    child.stdout.on('data', (chunk: Buffer) => {
      if (stdout.length < MAX_BYTES) {
        stdout += chunk.toString('utf8');
      }
    });

    child.stderr.on('data', (chunk: Buffer) => {
      if (stderr.length < MAX_BYTES) {
        stderr += chunk.toString('utf8');
      }
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({
        exitCode: code ?? (timedOut ? 124 : 1),
        stdout: stdout.slice(0, MAX_BYTES),
        stderr: timedOut
          ? `${stderr}\n[Terminated: Execution exceeded 3-second time limit.]`.trim()
          : stderr.slice(0, MAX_BYTES),
        timedOut,
      });
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({
        exitCode: 1,
        stdout,
        stderr: err.message,
        timedOut: false,
      });
    });

    if (stdinText.length > 0) {
      child.stdin.write(stdinText.endsWith('\n') ? stdinText : `${stdinText}\n`);
    }
    child.stdin.end();
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/repo', async (_req, res) => {
    try {
      const [files, commits] = await Promise.all([collectRepoFiles(REPO_DIR), getGitCommits()]);
      res.json({
        name: 'cs101-student-grade-ledger-c',
        branch: 'main',
        standard: 'ISO C11',
        compiler: 'gcc -Wall -Wextra -Werror -std=c11',
        files,
        commits,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load repository';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/compile-run', async (req, res) => {
    const body = (req.body ?? {}) as {
      files?: Record<string, string>;
      stdin?: string;
    };
    const stdinText = typeof body.stdin === 'string' ? body.stdin : '4\n6\n7\n';
    const startMs = Date.now();
    let sandboxDir: string | null = null;

    try {
      sandboxDir = await createSandboxRepo(body.files);
      const gccArgs = [
        '-Wall',
        '-Wextra',
        '-Werror',
        '-std=c11',
        '-Iinclude',
        'src/ledger.c',
        'src/main.c',
        '-o',
        'build/grade_ledger',
      ];
      const compilerCommand = `gcc ${gccArgs.join(' ')}`;

      try {
        const compileRes = await execFileAsync('gcc', gccArgs, {
          cwd: sandboxDir,
          timeout: 5000,
        });
        const runRes = await runBinaryWithStdin(
          path.join(sandboxDir, 'build/grade_ledger'),
          sandboxDir,
          stdinText
        );

        res.json({
          compiled: true,
          compilerCommand,
          compilerOutput: [compileRes.stdout, compileRes.stderr].filter(Boolean).join('\n') || '0 warnings, 0 errors.',
          exitCode: runRes.exitCode,
          stdout: runRes.stdout,
          stderr: runRes.stderr,
          durationMs: Date.now() - startMs,
        });
      } catch (compileErr) {
        const errObj = compileErr as { stderr?: string; stdout?: string; message?: string };
        res.json({
          compiled: false,
          compilerCommand,
          compilerOutput: errObj.stderr || errObj.stdout || errObj.message || 'Compilation failed',
          exitCode: 1,
          stdout: '',
          stderr: '',
          durationMs: Date.now() - startMs,
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Server execution error';
      res.status(500).json({ error: message });
    } finally {
      if (sandboxDir) {
        await fs.rm(sandboxDir, { recursive: true, force: true }).catch(() => undefined);
      }
    }
  });

  app.post('/api/run-tests', async (req, res) => {
    const body = (req.body ?? {}) as { files?: Record<string, string> };
    const startMs = Date.now();
    let sandboxDir: string | null = null;

    try {
      sandboxDir = await createSandboxRepo(body.files);
      const gccArgs = [
        '-Wall',
        '-Wextra',
        '-Werror',
        '-std=c11',
        '-Iinclude',
        'src/ledger.c',
        'tests/test_ledger.c',
        '-o',
        'build/test_ledger',
      ];
      const compilerCommand = `gcc ${gccArgs.join(' ')}`;

      try {
        const compileRes = await execFileAsync('gcc', gccArgs, {
          cwd: sandboxDir,
          timeout: 5000,
        });
        const runRes = await runBinaryWithStdin(
          path.join(sandboxDir, 'build/test_ledger'),
          sandboxDir,
          ''
        );

        res.json({
          compiled: true,
          compilerCommand,
          compilerOutput: [compileRes.stdout, compileRes.stderr].filter(Boolean).join('\n') || '0 warnings, 0 errors.',
          exitCode: runRes.exitCode,
          stdout: runRes.stdout,
          stderr: runRes.stderr,
          durationMs: Date.now() - startMs,
        });
      } catch (compileErr) {
        const errObj = compileErr as { stderr?: string; stdout?: string; message?: string };
        res.json({
          compiled: false,
          compilerCommand,
          compilerOutput: errObj.stderr || errObj.stdout || errObj.message || 'Test compilation failed',
          exitCode: 1,
          stdout: '',
          stderr: '',
          durationMs: Date.now() - startMs,
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Server test error';
      res.status(500).json({ error: message });
    } finally {
      if (sandboxDir) {
        await fs.rm(sandboxDir, { recursive: true, force: true }).catch(() => undefined);
      }
    }
  });

  app.get('/api/repo/download', async (_req, res) => {
    try {
      const files = await collectRepoFiles(REPO_DIR);
      const zip = new JSZip();
      const rootFolder = zip.folder('cs101-student-grade-ledger-c');

      for (const file of files) {
        rootFolder?.file(file.path, file.content);
      }

      const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="cs101-student-grade-ledger-c.zip"');
      res.send(buffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to package repository';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CS101 C Lab server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
