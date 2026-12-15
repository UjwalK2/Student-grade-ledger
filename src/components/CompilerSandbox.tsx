import { useEffect, useState } from 'react';
import { Play, FlaskConical, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import type { CompileRunResult } from '../types.ts';

interface CompilerSandboxProps {
  editedFiles: Record<string, string>;
}

const STDIN_PRESETS = [
  {
    label: 'Merit List & Analytics',
    description: 'Loads sample data, prints sorted Merit List (4), Subject Stats (6), and exits (7).',
    stdin: '4\n6\n7\n',
  },
  {
    label: 'Search Roll 104',
    description: 'Looks up Roll Number 104 (Meera Krishnan) detailed mark sheet (5 -> 104) and exits (7).',
    stdin: '5\n104\n7\n',
  },
  {
    label: 'Add New Student',
    description: 'Adds Roll 109 (Neha Verma), displays full table (3), and exits without saving (EOF).',
    stdin: '2\n109\nNeha Verma\n88\n84\n79\n93\n86\n3\n',
  },
];

export default function CompilerSandbox({ editedFiles }: CompilerSandboxProps) {
  const [stdinText, setStdinText] = useState('4\n6\n7\n');
  const [activePreset, setActivePreset] = useState(0);
  const [loadingMode, setLoadingMode] = useState<'run' | 'test' | null>(null);
  const [result, setResult] = useState<CompileRunResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runProgram = async (inputOverride?: string) => {
    setLoadingMode('run');
    setErrorMsg(null);
    try {
      const response = await fetch('/api/compile-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: editedFiles,
          stdin: inputOverride ?? stdinText,
        }),
      });
      if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
      }
      const data = (await response.json()) as CompileRunResult;
      setResult(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to execute compiler');
    } finally {
      setLoadingMode(null);
    }
  };

  const runUnitTests = async () => {
    setLoadingMode('test');
    setErrorMsg(null);
    try {
      const response = await fetch('/api/run-tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ files: editedFiles }),
      });
      if (!response.ok) {
        throw new Error(`Test request failed (${response.status})`);
      }
      const data = (await response.json()) as CompileRunResult;
      setResult(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to run unit tests');
    } finally {
      setLoadingMode(null);
    }
  };

  useEffect(() => {
    void runProgram('4\n6\n7\n');
  }, []);

  const modifiedCount = Object.keys(editedFiles).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Control Deck */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-5">
        <div className="flex flex-col gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Live GCC Compiler &amp; Stdin
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Compiles the C11 repository on the server with{' '}
              <code className="font-mono text-slate-700">-Wall -Wextra -Werror</code>.
              {modifiedCount > 0 ? ` Using ${modifiedCount} edited file(s).` : ''}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-slate-700">Input Scenarios</span>
            <div className="flex flex-col gap-1.5">
              {STDIN_PRESETS.map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setActivePreset(idx);
                    setStdinText(preset.stdin);
                    void runProgram(preset.stdin);
                  }}
                  className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                    activePreset === idx
                      ? 'bg-sky-50 border-sky-200 text-sky-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-medium">{preset.label}</div>
                  <div className="text-[11px] opacity-80 mt-0.5">{preset.description}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="stdin-input" className="text-xs font-medium text-slate-700">
              Program Stdin (Menu Choices)
            </label>
            <textarea
              id="stdin-input"
              rows={4}
              value={stdinText}
              onChange={(e) => {
                setActivePreset(-1);
                setStdinText(e.target.value);
              }}
              spellCheck={false}
              className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            disabled={loadingMode !== null}
            onClick={() => void runProgram()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loadingMode === 'run' ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4" aria-hidden="true" />
            )}
            Compile &amp; Run Program
          </button>

          <button
            type="button"
            disabled={loadingMode !== null}
            onClick={() => void runUnitTests()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loadingMode === 'test' ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <FlaskConical className="w-4 h-4" aria-hidden="true" />
            )}
            Run Automated Unit Tests (make test)
          </button>
        </div>
      </div>

      {/* Right Terminal Stage */}
      <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col text-slate-100">
        <div className="px-4 py-3 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-xs text-slate-300 truncate">
            {result ? result.compilerCommand : 'gcc -Wall -Wextra -Werror -std=c11 -Iinclude ...'}
          </div>
          {result && (
            <div className="flex items-center gap-3 text-xs font-mono tabular-nums shrink-0">
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  result.compiled && result.exitCode === 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {result.compiled && result.exitCode === 0 ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {result.compiled
                  ? `COMPILED · EXIT ${result.exitCode}`
                  : 'COMPILE ERROR'}
              </span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="text-slate-400">{result.durationMs} ms</span>
            </div>
          )}
        </div>

        <div className="p-4 flex-1 overflow-auto max-h-[520px] font-mono text-xs leading-relaxed">
          {errorMsg && (
            <div className="text-red-400 mb-3">Error: {errorMsg}</div>
          )}

          {!result && loadingMode && (
            <div className="text-slate-400">Compiling C11 source files with gcc...</div>
          )}

          {result && (
            <div className="flex flex-col gap-3">
              <div className="text-slate-400 border-b border-slate-800 pb-2">
                <span className="text-slate-500">Compiler diagnostics: </span>
                <span className={result.compiled ? 'text-emerald-400' : 'text-red-400'}>
                  {result.compilerOutput}
                </span>
              </div>

              {result.stdout && (
                <pre className="whitespace-pre text-slate-100 overflow-x-auto">
                  {result.stdout}
                </pre>
              )}

              {result.stderr && (
                <pre className="whitespace-pre-wrap text-red-400">
                  {result.stderr}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
