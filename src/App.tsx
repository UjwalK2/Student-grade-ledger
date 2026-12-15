import { useEffect, useState } from 'react';
import { Download, Copy, Check, ArrowUpRight } from 'lucide-react';
import GradeSimulator from './components/GradeSimulator.tsx';
import RepoExplorer from './components/RepoExplorer.tsx';
import CompilerSandbox from './components/CompilerSandbox.tsx';
import type { RepoPayload } from './types.ts';

const SYLLABUS_MAP = [
  {
    concept: '01. Structures & Constants',
    detail: 'Student and SubjectStats structs, subject enums, header guards',
    file: 'include/grade_ledger.h',
  },
  {
    concept: '02. Grading & Sorting Algorithms',
    detail: 'Selection sort by percentage, linear search, subject analytics',
    file: 'src/ledger.c',
  },
  {
    concept: '03. Menu CLI & Safe Input',
    detail: 'fgets + sscanf integer validation, switch-case menu loop',
    file: 'src/main.c',
  },
  {
    concept: '04. Automated Unit Tests',
    detail: 'Assert-based boundary tests for pass/fail, sorting, and file loading',
    file: 'tests/test_ledger.c',
  },
];

const GRADING_SCALE = [
  { range: '90.0% – 100.0%', grade: 'O', remark: 'Outstanding', rule: 'All 5 subjects >= 40' },
  { range: '80.0% – 89.9%', grade: 'A+', remark: 'Excellent', rule: 'All 5 subjects >= 40' },
  { range: '70.0% – 79.9%', grade: 'A', remark: 'Very Good', rule: 'All 5 subjects >= 40' },
  { range: '60.0% – 69.9%', grade: 'B+', remark: 'Good', rule: 'All 5 subjects >= 40' },
  { range: '50.0% – 59.9%', grade: 'B', remark: 'Above Average', rule: 'All 5 subjects >= 40' },
  { range: '40.0% – 49.9%', grade: 'C', remark: 'Pass', rule: 'All 5 subjects >= 40' },
  { range: '0.0% – 39.9%', grade: 'F', remark: 'Fail', rule: 'Or any single subject < 40' },
];

const GIT_PUSH_COMMANDS = `unzip cs101-student-grade-ledger-c.zip
cd cs101-student-grade-ledger-c
git init -b main
git add .
git commit -m "feat: initial CS101 C11 student grade ledger"
git remote add origin https://github.com/<your-username>/cs101-student-grade-ledger-c.git
git push -u origin main`;

export default function App() {
  const [repo, setRepo] = useState<RepoPayload | null>(null);
  const [repoError, setRepoError] = useState<string | null>(null);
  const [selectedPath, setSelectedPath] = useState('src/ledger.c');
  const [editedFiles, setEditedFiles] = useState<Record<string, string>>({});
  const [copiedGit, setCopiedGit] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/repo')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<RepoPayload>;
      })
      .then((data) => {
        if (active) setRepo(data);
      })
      .catch((err) => {
        if (active) {
          setRepoError(err instanceof Error ? err.message : 'Unable to load repository');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleJumpToFile = (filePath: string) => {
    setSelectedPath(filePath);
    const el = document.getElementById('repository');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleUpdateFile = (path: string, content: string) => {
    setEditedFiles((prev) => ({ ...prev, [path]: content }));
  };

  const handleResetFile = (path: string) => {
    setEditedFiles((prev) => {
      const next = { ...prev };
      delete next[path];
      return next;
    });
  };

  const handleCopyGit = async () => {
    await navigator.clipboard.writeText(GIT_PUSH_COMMANDS);
    setCopiedGit(true);
    setTimeout(() => setCopiedGit(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#problem"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            CS101 C Lab
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#problem"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Problem Brief
            </a>
            <a
              href="#repository"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Repository
            </a>
            <a
              href="#sandbox"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              GCC Sandbox
            </a>
            <a
              href="#github-guide"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              GitHub Guide
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href="/api/repo/download"
              download="cs101-grade-ledger-c.zip"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download Repo .zip
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 flex flex-col gap-16">
        {/* Section 1: Problem Statement & Interactive Grading Simulator */}
        <section id="problem" className="scroll-mt-24 flex flex-col gap-8">
          <div className="flex flex-col gap-3 max-w-3xl">
            <div className="text-xs font-medium text-slate-500">
              CS101 Programming for Problem Solving
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              1st Semester Engineering
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              ISO C11 Standard
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Academic Performance &amp; Grade Ledger System in C
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Design and implement a modular, menu-driven C program to store first-semester student
              records across five core engineering subjects, evaluate pass/fail status and letter
              grades, sort a class merit list, search by roll number, and compute subject-wise
              class statistics.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Problem Specification & Rubric */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-5">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    01. Functional Specification
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Every student record stores a unique integer roll number, full name (up to 49
                    characters), and integer marks in five subjects ranging from 0 to 100.
                  </p>
                </div>

                <ol className="flex flex-col gap-3 text-sm text-slate-700 leading-relaxed list-decimal pl-5">
                  <li>
                    <strong className="font-semibold text-slate-900">Record Storage &amp; File I/O:</strong>{' '}
                    Load initial records from <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">data/sample_students.txt</code> and support adding new students or saving updates back to disk.
                  </li>
                  <li>
                    <strong className="font-semibold text-slate-900">Pass/Fail &amp; Grade Calculation:</strong>{' '}
                    Compute total (out of 500) and percentage. A student passes only when every
                    subject mark is <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">&gt;= 40</code>; failing any single subject assigns grade <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">F</code>.
                  </li>
                  <li>
                    <strong className="font-semibold text-slate-900">Merit List Sorting:</strong>{' '}
                    Sort students in descending order of percentage, breaking ties by ascending roll number.
                  </li>
                  <li>
                    <strong className="font-semibold text-slate-900">Roll Lookup &amp; Subject Analytics:</strong>{' '}
                    Search any roll number for a detailed mark sheet, and report class average,
                    highest mark, and pass rate for each subject.
                  </li>
                </ol>

                {/* Grading Rubric Table */}
                <div className="pt-2">
                  <h3 className="text-sm font-semibold text-slate-900 mb-2.5">
                    02. University Grading Rubric
                  </h3>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <th className="py-2.5 px-3 font-semibold">Percentage</th>
                          <th className="py-2.5 px-3 font-semibold">Grade</th>
                          <th className="py-2.5 px-3 font-semibold">Classification</th>
                          <th className="py-2.5 px-3 font-semibold">Condition</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {GRADING_SCALE.map((row) => (
                          <tr key={row.grade} className="hover:bg-slate-50/70">
                            <td className="py-2 px-3 font-mono tabular-nums text-slate-700">
                              {row.range}
                            </td>
                            <td className="py-2 px-3 font-mono font-semibold text-slate-900">
                              {row.grade}
                            </td>
                            <td className="py-2 px-3 text-slate-700">{row.remark}</td>
                            <td className="py-2 px-3 text-slate-500">{row.rule}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Syllabus-to-Code Quick Jump */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SYLLABUS_MAP.map((item) => (
                  <button
                    key={item.file}
                    type="button"
                    onClick={() => handleJumpToFile(item.file)}
                    className="text-left bg-white border border-slate-200 hover:border-sky-300 rounded-xl p-4 transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {item.concept}
                      </span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.detail}</p>
                    <div className="text-[11px] font-mono text-sky-700 mt-2">{item.file}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Simulator */}
            <div className="lg:col-span-5">
              <GradeSimulator />
            </div>
          </div>
        </section>

        {/* Section 2: GitHub Repository Explorer */}
        <section id="repository" className="scroll-mt-24 flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                02. GitHub Repository &amp; Source Code
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Inspect all 10 repository files, browse the git commit history, or edit C source files
                to test changes in the live GCC sandbox below.
              </p>
            </div>
            <div className="text-xs text-slate-500 font-mono">
              gcc -Wall -Wextra -Werror -std=c11
            </div>
          </div>

          {repoError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
              Failed to load repository files: {repoError}
            </div>
          )}

          {!repo && !repoError && (
            <div className="p-8 bg-white border border-slate-200 rounded-xl text-sm text-slate-500">
              Loading repository structure...
            </div>
          )}

          {repo && (
            <RepoExplorer
              repoName={repo.name}
              branch={repo.branch}
              files={repo.files}
              commits={repo.commits}
              selectedPath={selectedPath}
              onSelectPath={setSelectedPath}
              editedFiles={editedFiles}
              onUpdateFile={handleUpdateFile}
              onResetFile={handleResetFile}
            />
          )}
        </section>

        {/* Section 3: Live GCC Compiler & Unit Test Workbench */}
        <section id="sandbox" className="scroll-mt-24 flex flex-col gap-5">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              03. Live GCC Compilation &amp; Test Execution
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Every run compiles <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">src/ledger.c</code> and{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">src/main.c</code> inside an isolated
              server sandbox using real <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">gcc</code>.
            </p>
          </div>

          <CompilerSandbox editedFiles={editedFiles} />
        </section>

        {/* Section 4: Push to GitHub Guide */}
        <section id="github-guide" className="scroll-mt-24 flex flex-col gap-5">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              04. Publish to Your GitHub Account
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Download the complete repository archive (includes <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">Makefile</code>,{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.gitignore</code>, and{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.github/workflows/c-ci.yml</code>) and push it to GitHub.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 flex flex-col gap-3 text-sm text-slate-600">
              <h3 className="text-base font-semibold text-slate-900">
                Included CI Automation
              </h3>
              <p className="leading-relaxed">
                Once pushed to GitHub, the included <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">c-ci.yml</code> workflow
                automatically runs <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">make all</code> and{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">make test</code> on Ubuntu Linux for every commit and pull request.
              </p>
              <div>
                <a
                  href="/api/repo/download"
                  download="cs101-grade-ledger-c.zip"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download cs101-grade-ledger-c.zip
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-900 rounded-xl overflow-hidden border border-slate-800">
              <div className="px-4 py-2.5 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-slate-400">Terminal Commands</span>
                <button
                  type="button"
                  onClick={handleCopyGit}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedGit ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy Commands
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 font-mono text-xs leading-6 text-slate-100 overflow-x-auto">
                {GIT_PUSH_COMMANDS}
              </pre>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div>CS101 First-Semester Engineering C Laboratory · Academic Performance &amp; Grade Ledger</div>
          <div className="flex items-center gap-6">
            <a href="#problem" className="hover:text-slate-900 transition-colors">
              Problem Brief
            </a>
            <a href="#repository" className="hover:text-slate-900 transition-colors">
              Source Code
            </a>
            <a href="/api/repo/download" download="cs101-grade-ledger-c.zip" className="hover:text-slate-900 transition-colors">
              Download ZIP
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
