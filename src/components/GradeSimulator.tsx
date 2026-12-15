import { useState } from 'react';
import { CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';

interface SubjectMeta {
  code: string;
  title: string;
}

const SUBJECTS: SubjectMeta[] = [
  { code: 'MATH101', title: 'Engg. Mathematics' },
  { code: 'PHYS101', title: 'Engg. Physics' },
  { code: 'ELEC101', title: 'Basic Electrical' },
  { code: 'CS101', title: 'Programming in C' },
  { code: 'MECH101', title: 'Engg. Graphics' },
];

function computeGrade(percentage: number, passedAll: boolean): { grade: string; remark: string } {
  if (!passedAll || percentage < 40) {
    return { grade: 'F', remark: 'Fail (Requires >= 40 in every subject)' };
  }
  if (percentage >= 90) return { grade: 'O', remark: 'Outstanding' };
  if (percentage >= 80) return { grade: 'A+', remark: 'Excellent' };
  if (percentage >= 70) return { grade: 'A', remark: 'Very Good' };
  if (percentage >= 60) return { grade: 'B+', remark: 'Good' };
  if (percentage >= 50) return { grade: 'B', remark: 'Above Average' };
  return { grade: 'C', remark: 'Pass' };
}

export default function GradeSimulator() {
  const [marks, setMarks] = useState<number[]>([92, 88, 85, 96, 90]);

  const total = marks.reduce((acc, m) => acc + m, 0);
  const percentage = total / 5;
  const failedSubjects = SUBJECTS.filter((_, idx) => marks[idx] < 40);
  const passedAll = failedSubjects.length === 0;
  const { grade, remark } = computeGrade(percentage, passedAll);

  const handleSliderChange = (index: number, value: number) => {
    const next = [...marks];
    next[index] = value;
    setMarks(next);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Interactive Grading Rule Simulator
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Mirrors <code className="font-mono text-slate-700">calculate_student_metrics()</code> in{' '}
            <code className="font-mono text-slate-700">src/ledger.c</code>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMarks([92, 88, 85, 96, 90])}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Preset Test Scenarios */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
        <button
          type="button"
          onClick={() => setMarks([92, 88, 85, 96, 90])}
          className="flex-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Top Scorer
        </button>
        <button
          type="button"
          onClick={() => setMarks([95, 92, 93, 90, 35])}
          className="flex-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          1-Subject Fail
        </button>
        <button
          type="button"
          onClick={() => setMarks([40, 40, 40, 40, 40])}
          className="flex-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Pass Boundary
        </button>
      </div>

      {/* Labeled Subject Sliders */}
      <div className="flex flex-col gap-3.5">
        {SUBJECTS.map((sub, idx) => {
          const val = marks[idx];
          const isSubjectFail = val < 40;
          return (
            <div key={sub.code} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor={`slider-${sub.code}`} className="font-medium text-slate-700">
                  <span className="font-mono text-slate-900">{sub.code}</span>
                  <span className="text-slate-400 mx-1.5">·</span>
                  <span>{sub.title}</span>
                </label>
                <span
                  className={`font-mono tabular-nums font-medium ${
                    isSubjectFail ? 'text-red-600' : 'text-slate-900'
                  }`}
                >
                  {val} / 100 {isSubjectFail ? '(FAIL)' : '(PASS)'}
                </span>
              </div>
              <input
                id={`slider-${sub.code}`}
                type="range"
                min={0}
                max={100}
                value={val}
                onChange={(e) => handleSliderChange(idx, Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
              />
            </div>
          );
        })}
      </div>

      {/* Computed Output Summary */}
      <div className="border-t border-slate-100 pt-4 grid grid-cols-3 gap-4">
        <div>
          <div className="text-xs text-slate-500">Total Marks</div>
          <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
            {total} / 500
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Percentage</div>
          <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
            {percentage.toFixed(1)}%
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Final Grade</div>
          <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
            {grade}
          </div>
        </div>
      </div>

      {/* Dual-coded Pass/Fail Result Banner */}
      <div
        className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs ${
          passedAll
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
            : 'bg-red-50/70 border-red-200 text-red-900'
        }`}
      >
        {passedAll ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <div>
          <div className="font-semibold">
            {passedAll ? 'PASS · All 5 subjects >= 40' : `FAIL · Below 40 in ${failedSubjects.map((s) => s.code).join(', ')}`}
          </div>
          <div className="mt-0.5 opacity-90">{remark}</div>
        </div>
      </div>
    </div>
  );
}
