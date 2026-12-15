import { useState } from 'react';
import {
  FileCode2,
  FileText,
  FolderOpen,
  GitBranch,
  GitCommitHorizontal,
  Copy,
  Check,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import type { GitCommit, RepoFile } from '../types.ts';

interface RepoExplorerProps {
  repoName: string;
  branch: string;
  files: RepoFile[];
  commits: GitCommit[];
  selectedPath: string;
  onSelectPath: (path: string) => void;
  editedFiles: Record<string, string>;
  onUpdateFile: (path: string, content: string) => void;
  onResetFile: (path: string) => void;
}

const EDITABLE_PATHS = new Set([
  'src/main.c',
  'src/ledger.c',
  'include/grade_ledger.h',
  'tests/test_ledger.c',
  'data/sample_students.txt',
]);

export default function RepoExplorer({
  repoName,
  branch,
  files,
  commits,
  selectedPath,
  onSelectPath,
  editedFiles,
  onUpdateFile,
  onResetFile,
}: RepoExplorerProps) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showCommits, setShowCommits] = useState(false);

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0];
  const displayContent = activeFile
    ? editedFiles[activeFile.path] ?? activeFile.content
    : '';
  const isModified = activeFile ? typeof editedFiles[activeFile.path] === 'string' : false;
  const canEdit = activeFile ? EDITABLE_PATHS.has(activeFile.path) : false;

  const lines = displayContent.split('\n');

  const handleCopy = async () => {
    if (!displayContent) return;
    await navigator.clipboard.writeText(displayContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Repository Top Header */}
      <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-sm">
          <GitBranch className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
          <span className="font-mono font-semibold text-slate-900">{repoName}</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="text-xs text-slate-600 font-mono">{branch}</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="text-xs text-slate-500 tabular-nums">{files.length} files</span>
        </div>

        <button
          type="button"
          onClick={() => setShowCommits((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <GitCommitHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          {showCommits ? 'Hide Commit Log' : `${commits.length} Commits`}
        </button>
      </div>

      {/* Collapsible Git Commit History */}
      {showCommits && commits.length > 0 && (
        <div className="border-b border-slate-200 bg-slate-50/60 px-5 py-3">
          <div className="text-xs font-medium text-slate-500 mb-2">
            Git Commit History ({branch})
          </div>
          <div className="divide-y divide-slate-200/70">
            {commits.map((commit) => (
              <div key={commit.hash} className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <code className="font-mono text-sky-700 font-medium">{commit.hash}</code>
                  <span className="text-slate-800 font-medium">{commit.message}</span>
                </div>
                <div className="text-slate-500 tabular-nums">
                  {commit.author} · {commit.date}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Split Explorer: File Tree + Source Code Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
        {/* Left File Tree */}
        <aside className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/40 p-3">
          <div className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-semibold text-slate-500">
            <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
            Repository Files
          </div>
          <nav aria-label="Repository files" className="mt-1 flex flex-col gap-0.5">
            {files.map((file) => {
              const isSelected = activeFile?.path === file.path;
              const isFileEdited = typeof editedFiles[file.path] === 'string';
              const isCode = file.language === 'c' || file.language === 'c-header' || file.language === 'makefile';
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => {
                    onSelectPath(file.path);
                    setIsEditing(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50 text-sky-900 font-medium'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {isCode ? (
                      <FileCode2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? 'text-sky-600' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                    ) : (
                      <FileText
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? 'text-sky-600' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-mono truncate">{file.path}</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono tabular-nums shrink-0">
                    {isFileEdited ? 'Modified' : `${file.bytes} B`}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right File Viewer / Editor */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col min-w-0">
          {activeFile ? (
            <>
              <div className="px-4 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
                <div className="flex items-center gap-2.5 min-w-0 text-xs">
                  <span className="font-mono font-semibold text-slate-900 truncate">
                    {activeFile.path}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <span className="text-slate-500 tabular-nums">{lines.length} lines</span>
                  {isModified && (
                    <>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-amber-700 font-medium">Edited in sandbox</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setIsEditing((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isEditing
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      {isEditing ? 'Done Editing' : 'Edit File'}
                    </button>
                  )}

                  {isModified && (
                    <button
                      type="button"
                      onClick={() => {
                        onResetFile(activeFile.path);
                        setIsEditing(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      Reset
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              {isEditing ? (
                <textarea
                  value={displayContent}
                  onChange={(e) => onUpdateFile(activeFile.path, e.target.value)}
                  spellCheck={false}
                  aria-label={`Edit ${activeFile.path}`}
                  className="w-full flex-1 min-h-[460px] p-4 font-mono text-xs leading-6 text-slate-900 bg-slate-50/50 focus:outline-none resize-y"
                />
              ) : (
                <div className="flex-1 overflow-auto max-h-[540px] bg-white">
                  <table className="w-full border-collapse text-xs font-mono leading-6">
                    <tbody>
                      {lines.map((lineText, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/80">
                          <td className="select-none w-12 px-3 text-right text-slate-400 border-r border-slate-100 tabular-nums align-top">
                            {idx + 1}
                          </td>
                          <td className="px-4 text-slate-800 whitespace-pre">
                            {lineText || ' '}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <div className="p-8 text-sm text-slate-500">Select a file to inspect its source code.</div>
          )}
        </div>
      </div>
    </div>
  );
}
