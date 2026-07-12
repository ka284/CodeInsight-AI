import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, Spinner, EmptyState } from '../components/common/UIComponents';
import { FolderIcon, CloudArrowUpIcon, PlusIcon, ClockIcon } from '@heroicons/react/24/outline';
import { formatDistanceToNow } from 'date-fns';

function StatCard({ label, value, color = 'blue' }) {
  const colors = { blue: 'text-blue-500', green: 'text-green-500', purple: 'text-purple-500', yellow: 'text-yellow-500' };
  return (
    <div className="card p-5">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${colors[color]}`}>{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    projectService.list()
      .then(data => setProjects(data.results || data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const completed  = projects.filter(p => p.status === 'completed').length;
  const analyzing  = projects.filter(p => p.status === 'analyzing').length;
  const recent     = projects.slice(0, 6);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.first_name || user?.username} 👋
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Here's what's happening with your projects.</p>
        </div>
        <Link to="/upload" className="btn-primary gap-2">
          <PlusIcon className="w-4 h-4" />
          New Project
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Projects"    value={projects.length} color="blue" />
        <StatCard label="Analysed"          value={completed}       color="green" />
        <StatCard label="In Progress"       value={analyzing}       color="yellow" />
        <StatCard label="AI Analyses Run"   value={completed * 4}   color="purple" />
      </div>

      {/* Recent projects */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Projects</h2>
          <Link to="/upload" className="btn-ghost text-sm gap-1">
            <CloudArrowUpIcon className="w-4 h-4" /> Upload
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-10"><Spinner /></div>
        ) : recent.length === 0 ? (
          <EmptyState
            icon={FolderIcon}
            title="No projects yet"
            message="Upload a ZIP file or import a GitHub repository to get started."
            action={
              <Link to="/upload" className="btn-primary">
                <CloudArrowUpIcon className="w-4 h-4" /> Upload Project
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-dark-border">
            {recent.map(p => (
              <div
                key={p.id}
                onClick={() => navigate(`/projects/${p.id}`)}
                className="flex items-center justify-between py-3 px-2 hover:bg-gray-50 dark:hover:bg-white/5 rounded-xl cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <FolderIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{p.name}</p>
                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                      <ClockIcon className="w-3 h-3" />
                      {formatDistanceToNow(new Date(p.created_at), { addSuffix: true })}
                      {p.language && <span className="ml-2 px-1.5 py-0.5 bg-gray-100 dark:bg-white/10 rounded text-gray-500 dark:text-gray-400">{p.language}</span>}
                    </p>
                  </div>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
