import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { projectService, analysisService } from '../services/projectService';
import { StatusBadge, Spinner, EmptyState } from '../components/common/UIComponents';
import ScoreDashboard from '../components/charts/ScoreDashboard';
import ProjectRadarChart from '../components/charts/ProjectRadarChart';
import {
  DocumentTextIcon, ChatBubbleLeftIcon, ShieldCheckIcon,
  CodeBracketIcon, CpuChipIcon, TrashIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ActionCard = ({ to, icon: Icon, title, desc, color }) => (
  <Link to={to} className="card p-5 hover:shadow-md transition-all group">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <p className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{title}</p>
    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{desc}</p>
  </Link>
);

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  const load = () =>
    projectService.get(id).then(setProject).finally(() => setLoading(false));

  useEffect(() => { load(); }, [id]);

  const runAnalysis = async () => {
    setRunning(true);
    try {
      await analysisService.run(id);
      toast.success('Analysis complete!');
      load();
    } catch { }
    finally { setRunning(false); }
  };

  const deleteProject = async () => {
    if (!window.confirm('Delete this project?')) return;
    await projectService.delete(id);
    toast.success('Project deleted.');
    navigate('/dashboard');
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!project) return <EmptyState title="Project not found" message="This project does not exist or you don't have access." />;

  const actions = [
    { to: `/projects/${id}/documentation`, icon: DocumentTextIcon, title: 'AI Documentation', desc: 'Generate README, API docs', color: 'bg-blue-500' },
    { to: `/projects/${id}/chat`,          icon: ChatBubbleLeftIcon, title: 'AI Chat',         desc: 'Ask questions about the code', color: 'bg-purple-500' },
    { to: `/projects/${id}/architecture`,  icon: CpuChipIcon,        title: 'Architecture',    desc: 'Diagrams & flow charts', color: 'bg-indigo-500' },
    { to: `/projects/${id}/codereview`,    icon: CodeBracketIcon,    title: 'Code Review',     desc: 'Issues & improvements', color: 'bg-yellow-500' },
    { to: `/projects/${id}/security`,      icon: ShieldCheckIcon,    title: 'Security Scan',   desc: 'Vulnerabilities report', color: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{project.name}</h1>
            <StatusBadge status={project.status} />
          </div>
          {project.description && <p className="text-sm text-gray-500 dark:text-gray-400">{project.description}</p>}
          <div className="flex flex-wrap gap-2 mt-2">
            {project.language  && <span className="score-badge bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">{project.language}</span>}
            {project.framework && <span className="score-badge bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">{project.framework}</span>}
          </div>
        </div>
        <div className="flex gap-2">
          {(project.status === 'pending' || project.status === 'completed' || project.status === 'failed') && (
            <button onClick={runAnalysis} disabled={running} className="btn-primary">
              {running ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Analysing…</> : project.status === 'completed' ? '↻ Re-run Analysis' : '▶ Run Analysis'}
            </button>
          )}
          <button onClick={deleteProject} className="btn-ghost text-red-500 hover:text-red-600">
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Files',     value: project.total_files     ?? '—' },
          { label: 'Lines',     value: project.total_lines     ?? '—' },
          { label: 'Classes',   value: project.total_classes   ?? '—' },
          { label: 'Functions', value: project.total_functions ?? '—' },
        ].map(({ label, value }) => (
          <div key={label} className="card p-4 text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{typeof value === 'number' ? value.toLocaleString() : value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Analysis summary */}
      {project.status === 'completed' && (
        <>
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2"><ScoreDashboard project={project} /></div>
            <ProjectRadarChart project={project} />
          </div>

          {/* AI Actions */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">AI Tools</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {actions.map(a => <ActionCard key={a.to} {...a} />)}
            </div>
          </div>
        </>
      )}

      {/* Dependencies */}
      {project.dependencies?.length > 0 && (
        <div className="card p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Dependencies ({project.dependencies.length})</h3>
          <div className="flex flex-wrap gap-2">
            {project.dependencies.map(d => (
              <span key={d} className="px-2.5 py-1 bg-gray-100 dark:bg-white/10 text-xs rounded-lg text-gray-700 dark:text-gray-300">{d}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
