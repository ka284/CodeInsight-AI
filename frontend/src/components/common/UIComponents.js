import React from 'react';
import clsx from 'clsx';

/**
 * Circular score indicator with gradient.
 */
export function ScoreRing({ score, label, size = 100, strokeWidth = 8 }) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, score ?? 0));
  const dash = (pct / 100) * circ;

  const color = pct >= 75 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor"
          className="text-gray-200 dark:text-gray-700" strokeWidth={strokeWidth} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color}
          strokeWidth={strokeWidth} strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition: 'stroke-dasharray 0.8s ease' }} />
      </svg>
      <div className="text-center -mt-1">
        <p className="text-xl font-bold text-gray-900 dark:text-white">{pct.toFixed(0)}</p>
        {label && <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>}
      </div>
    </div>
  );
}

/**
 * Linear progress bar.
 */
export function ProgressBar({ value, max = 100, color = 'blue', label, showValue = true }) {
  const pct = Math.min(100, Math.max(0, ((value ?? 0) / max) * 100));
  const colorMap = {
    blue:   'bg-blue-500',
    green:  'bg-green-500',
    yellow: 'bg-yellow-500',
    red:    'bg-red-500',
    purple: 'bg-purple-500',
  };

  return (
    <div>
      {(label || showValue) && (
        <div className="flex justify-between mb-1">
          {label && <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>}
          {showValue && <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{pct.toFixed(0)}%</span>}
        </div>
      )}
      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={clsx('h-full rounded-full transition-all duration-700', colorMap[color] || colorMap.blue)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Severity badge for issues.
 */
export function SeverityBadge({ severity }) {
  const styles = {
    critical: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    high:     'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
    medium:   'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
    low:      'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  };
  return (
    <span className={clsx('score-badge capitalize', styles[severity] || styles.low)}>
      {severity}
    </span>
  );
}

/**
 * Loading spinner.
 */
export function Spinner({ size = 'md' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={clsx('border-4 border-primary-500 border-t-transparent rounded-full animate-spin', sizes[size])} />
  );
}

/**
 * Empty state placeholder.
 */
export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && <Icon className="w-14 h-14 text-gray-300 dark:text-gray-600 mb-4" />}
      <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">{title}</h3>
      {message && <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mb-4">{message}</p>}
      {action}
    </div>
  );
}

/**
 * Status badge for project status.
 */
export function StatusBadge({ status }) {
  const map = {
    pending:   'badge-pending',
    extracting:'badge-analyzing',
    analyzing: 'badge-analyzing',
    completed: 'badge-completed',
    failed:    'badge-failed',
  };
  return <span className={clsx('score-badge capitalize', map[status] || 'badge-pending')}>{status}</span>;
}

/**
 * Code block with copy button.
 */
export function CodeBlock({ code, language }) {
  const copy = () => navigator.clipboard.writeText(code);
  return (
    <div className="relative group">
      <button
        onClick={copy}
        className="absolute top-3 right-3 btn-secondary text-xs py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        Copy
      </button>
      <pre className={clsx('code-block', `language-${language || 'text'}`)}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
