import React from 'react';
import {
  RadarChart, PolarGrid, PolarAngleAxis,
  Radar, ResponsiveContainer, Tooltip,
} from 'recharts';

export default function ProjectRadarChart({ project }) {
  const data = [
    { metric: 'Health',         value: project.health_score         ?? 0 },
    { metric: 'Documentation',  value: project.documentation_score  ?? 0 },
    { metric: 'Security',       value: project.security_score       ?? 0 },
    { metric: 'Maintainability',value: project.maintainability_score ?? 0 },
    { metric: 'Complexity',     value: project.complexity_score      ?? 0 },
    { metric: 'AI Confidence',  value: project.ai_confidence_score  ?? 0 },
  ];

  return (
    <div className="card p-6">
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Quality Radar</h3>
      <ResponsiveContainer width="100%" height={260}>
        <RadarChart data={data}>
          <PolarGrid stroke="#374151" />
          <PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 11 }} />
          <Radar
            name="Score"
            dataKey="value"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.2}
          />
          <Tooltip
            contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }}
            labelStyle={{ color: '#f9fafb' }}
            itemStyle={{ color: '#60a5fa' }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
