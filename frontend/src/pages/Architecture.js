import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { projectService, analysisService } from '../services/projectService';
import { Spinner, EmptyState } from '../components/common/UIComponents';
import { CpuChipIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

function MermaidDiagram({ chart, title }) {
  const ref = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!chart || !ref.current) return;
    import('mermaid').then(({ default: mermaid }) => {
      mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'loose' });
      const id = `mermaid-${Math.random().toString(36).slice(2)}`;
      mermaid.render(id, chart)
        .then(({ svg }) => { if (ref.current) ref.current.innerHTML = svg; })
        .catch(() => setError(true));
    });
  }, [chart]);

  if (!chart) return null;
  if (error) return (
    <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-xl">
      <p className="text-xs text-gray-400 mb-2 font-semibold">{title} (source)</p>
      <pre className="text-xs text-gray-500 overflow-x-auto whitespace-pre-wrap">{chart}</pre>
    </div>
  );
  return (
    <div className="p-4 bg-white dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10 overflow-x-auto">
      <p className="text-xs font-semibold text-gray-500 mb-3">{title}</p>
      <div ref={ref} />
    </div>
  );
}

export default function Architecture() {
  const { id } = useParams();
  const [project,  setProject]  = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [tab,      setTab]      = useState('tree');

  useEffect(() => {
    Promise.all([projectService.get(id), analysisService.result(id).catch(() => null)])
      .then(([p, a]) => { setProject(p); setAnalysis(a); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const TABS = ['tree', 'components', 'tech_stack', 'diagrams'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Architecture</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Project structure, components, and technology stack.</p>
      </div>

      {!analysis ? (
        <EmptyState icon={CpuChipIcon} title="No analysis yet"
          message="Run AI analysis on the Project Detail page first." />
      ) : (
        <>
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-gray-100 dark:bg-dark-card rounded-xl w-fit">
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
                  tab === t ? 'bg-white dark:bg-dark-surface shadow text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                }`}>
                {t.replace('_', ' ')}
              </button>
            ))}
          </div>

          {tab === 'tree' && (
            <div className="card p-6">
              <h3 className="text-base font-semibold mb-3 text-gray-900 dark:text-white">File Tree</h3>
              <pre className="code-block text-xs leading-5 overflow-x-auto whitespace-pre">
                {typeof project?.file_tree === 'string' ? project.file_tree : JSON.stringify(project?.file_tree, null, 2)}
              </pre>
            </div>
          )}

          {tab === 'components' && (
            <div className="card p-6 space-y-3">
              <h3 className="text-base font-semibold mb-3 text-gray-900 dark:text-white">Key Components</h3>
              {analysis.key_components?.length > 0 ? (
                analysis.key_components.map((c, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-white/5 rounded-xl">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-sm">
                      {i + 1}
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{typeof c === 'string' ? c : JSON.stringify(c)}</p>
                  </div>
                ))
              ) : <p className="text-sm text-gray-400">No components detected.</p>}
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Architecture Pattern</p>
                <span className="score-badge bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400">{analysis.architecture_pattern || 'Unknown'}</span>
              </div>
            </div>
          )}

          {tab === 'tech_stack' && (
            <div className="card p-6">
              <h3 className="text-base font-semibold mb-4 text-gray-900 dark:text-white">Technology Stack</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.tech_stack?.map((t, i) => (
                  <span key={i} className="px-3 py-1.5 bg-gray-100 dark:bg-white/10 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300">
                    {typeof t === 'string' ? t : JSON.stringify(t)}
                  </span>
                ))}
              </div>
              {analysis.summary && (
                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-200 dark:border-blue-800">
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1 uppercase tracking-wide">AI Summary</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{analysis.summary}</p>
                </div>
              )}
            </div>
          )}

          {tab === 'diagrams' && (
            <div className="space-y-6">
              <MermaidDiagram chart={analysis.class_diagram_mermaid} title="Class Diagram" />
              <MermaidDiagram chart={analysis.dependency_graph_mermaid} title="Dependency Graph" />
              <MermaidDiagram chart={analysis.app_flow_mermaid} title="Application Flow" />
              {!analysis.class_diagram_mermaid && !analysis.dependency_graph_mermaid && !analysis.app_flow_mermaid && (
                <p className="text-sm text-gray-400 text-center py-8">No diagrams available. Run Architecture analysis to generate them.</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
