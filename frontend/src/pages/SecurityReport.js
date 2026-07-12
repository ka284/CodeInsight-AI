import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { securityService } from '../services/projectService';
import { Spinner, EmptyState, SeverityBadge } from '../components/common/UIComponents';
import { ShieldCheckIcon, ArrowPathIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { ProgressBar } from '../components/common/UIComponents';

export default function SecurityReport() {
  const { id } = useParams();
  const [report,  setReport]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    securityService.report(id)
      .then(setReport).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const run = async () => {
    setRunning(true);
    try {
      const r = await securityService.scan(id);
      setReport(r); toast.success('Security scan complete!');
    } finally { setRunning(false); }
  };

  const downloadPdf = async () => {
    try {
      const blob = await securityService.pdf(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'security_report.pdf'; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('PDF download failed.'); }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const scoreColor = !report ? 'blue'
    : report.overall_score >= 75 ? 'green'
    : report.overall_score >= 50 ? 'yellow' : 'red';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Security Report</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">AI-powered vulnerability detection.</p>
        </div>
        <div className="flex gap-2">
          {report && (
            <button onClick={downloadPdf} className="btn-secondary gap-2">
              <ArrowDownTrayIcon className="w-4 h-4" /> PDF
            </button>
          )}
          <button onClick={run} disabled={running} className="btn-primary gap-2">
            {running
              ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Scanning…</>
              : <><ArrowPathIcon className="w-4 h-4" /> Run Scan</>}
          </button>
        </div>
      </div>

      {!report ? (
        <EmptyState icon={ShieldCheckIcon} title="No security report yet"
          message="Click 'Run Scan' to detect vulnerabilities in your project." />
      ) : (
        <>
          {/* Severity counts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Critical', value: report.critical_count, bg: 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800', text: 'text-red-600 dark:text-red-400' },
              { label: 'High',     value: report.high_count,     bg: 'bg-orange-50 dark:bg-orange-900/10 border-orange-200 dark:border-orange-800', text: 'text-orange-600 dark:text-orange-400' },
              { label: 'Medium',   value: report.medium_count,   bg: 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800', text: 'text-yellow-600 dark:text-yellow-400' },
              { label: 'Low',      value: report.low_count,      bg: 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800', text: 'text-green-600 dark:text-green-400' },
            ].map(({ label, value, bg, text }) => (
              <div key={label} className={`card p-4 text-center border ${bg}`}>
                <p className={`text-3xl font-bold ${text}`}>{value}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{label}</p>
              </div>
            ))}
          </div>

          {/* Security score */}
          <div className="card p-6">
            <ProgressBar value={report.overall_score} label="Security Score" color={scoreColor} />
            {report.summary && <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">{report.summary}</p>}
          </div>

          {/* Vulnerabilities */}
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Vulnerabilities ({report.vulnerabilities?.length ?? 0})
            </h2>
            {report.vulnerabilities?.length === 0 ? (
              <div className="card p-8 text-center">
                <ShieldCheckIcon className="w-10 h-10 text-green-500 mx-auto mb-2" />
                <p className="text-green-600 dark:text-green-400 font-semibold">No vulnerabilities detected!</p>
              </div>
            ) : report.vulnerabilities.map((v, i) => (
              <div key={i} className="card p-4">
                <div className="flex items-start gap-3">
                  <SeverityBadge severity={v.severity} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{v.type}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{v.description}</p>
                    {v.recommendation && (
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 italic">💡 {v.recommendation}</p>
                    )}
                    {v.file && <p className="text-xs text-gray-400 font-mono mt-1">{v.file}{v.line ? `:${v.line}` : ''}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
