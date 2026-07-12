import React from 'react';
import { ScoreRing, ProgressBar } from '../common/UIComponents';

const SCORES = [
  { key: 'health_score',          label: 'Health',         color: 'green'  },
  { key: 'documentation_score',   label: 'Documentation',  color: 'blue'   },
  { key: 'security_score',        label: 'Security',       color: 'purple' },
  { key: 'maintainability_score', label: 'Maintainability',color: 'yellow' },
  { key: 'complexity_score',      label: 'Complexity',     color: 'red'    },
  { key: 'ai_confidence_score',   label: 'AI Confidence',  color: 'blue'   },
];

export default function ScoreDashboard({ project }) {
  return (
    <div className="card p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Project Health Dashboard</h2>

      {/* Score rings */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
        {SCORES.map(({ key, label }) => (
          <div key={key} className="flex flex-col items-center">
            <ScoreRing score={project[key]} label={label} size={80} strokeWidth={7} />
          </div>
        ))}
      </div>

      {/* Progress bars */}
      <div className="space-y-4">
        {SCORES.map(({ key, label, color }) => (
          <ProgressBar key={key} value={project[key]} label={label} color={color} />
        ))}
      </div>
    </div>
  );
}
