import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { codeReviewService } from '../services/projectService';
import { Spinner, EmptyState, SeverityBadge } from '../components/common/UIComponents';
import { CodeBracketIcon, ArrowPathIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function CodeReview() {
  const { id } = useParams();
  const [report,    setReport]    = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [running,   setRunning]   = useState(false);
  const [activeTab, setActiveTab] = useState('issues');

  useEffect(() => {
    codeReviewService.report(id)
      .then(setReport).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const run = async () => {
    setRunning(true);
    try {
      const r = await codeReviewService.run(id);
      setReport(r); toast.success('Code review complete!');
    } finally { setRunning(false); }
  };

  const downloadPdf = async () => {
    try {
      const blob = await codeReviewService.pdf(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'code_review_report.pdf'; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('PDF download failed.'); }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const TABS = [{ key: 'issues', label: `Issues (${report?.issues?.length ?? 0})` }, { key: 'refactoring', label: 'Refactoring Suggestions' }];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Code Review</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">AI-powered code quality analysis.</p>
        </div>
        <div className="flex gap-2">
          {report && (
            <button onClick={downloadPdf} className="btn-secondary gap-2">
              <ArrowDownTrayIcon className="w-4 h-4" /> PDF
            </button>
          )}
          <button onClick={run} disabled={running} className="btn-primary gap-2">
            {running
              ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Reviewing…</>
              : <><ArrowPathIcon className="w-4 h-4" /> Run Review</>}
          </button>
        </div>
      </div>

      {!report ? (
        <EmptyState icon={CodeBracketIcon} title="No code review yet"
          message="Click 'Run Review' to start an AI-powered code quality analysis." />
      ) : (
        <>
          {/* Score cards */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Overall Score',        value: report.overall_score,          color: 'text-blue-500'   },
              { label: 'Maintainability',       value: report.maintainability_score,  color: 'text-green-500'  },
              { label: 'Complexity Score',      value: report.complexity_score,       color: 'text-yellow-500' },
            ].map(({ label, value, color }) => (
              <div key={label} className="card p-4 text-center">
                <p className={`text-3xl font-bold ${color}`}>{value?.toFixed(0) ?? '—'}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{label}</p>
              </div>
            ))}
          </div>

          {/* Summary */}
          {report.summary && (
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-xl">
              <p className="text-sm text-gray-700 dark:text-gray-300">{report.summary}</p>
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-gray-100 dark:bg-dark-card rounded-xl w-fit">
            {TABS.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === t.key ? 'bg-white dark:bg-dark-surface shadow text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'issues' && (
            <div className="space-y-3">
              {report.issues?.length === 0
                ? <p className="text-sm text-green-600 dark:text-green-400 text-center py-8">✅ No issues found!</p>
                : report.issues.map((issue, i) => (
                  <div key={i} className="card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <SeverityBadge severity={issue.severity} />
                          <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded">{issue.type}</span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{issue.description}</p>
                        {issue.suggestion && <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 italic">💡 {issue.suggestion}</p>}
                        {issue.file && <p className="text-xs text-gray-400 mt-1 font-mono">{issue.file}{issue.line ? `:${issue.line}` : ''}</p>}
                      </div>
                    </div>
                  </div>
                ))
              }
            </div>
          )}

          {activeTab === 'refactoring' && (
            <div className="space-y-3">
              {report.refactoring_suggestions?.length === 0
                ? <p className="text-sm text-gray-400 text-center py-8">No refactoring suggestions.</p>
                : report.refactoring_suggestions.map((s, i) => (
                  <div key={i} className="card p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-sm text-gray-900 dark:text-white">{s.title}</span>
                      <span className={`score-badge text-xs ${s.impact === 'high' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' : s.impact === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'}`}>{s.impact}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{s.description}</p>
                  </div>
                ))
              }
            </div>
          )}
        </>
      )}
    </div>
  );
}
