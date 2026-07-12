import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectService, analysisService } from '../services/projectService';
import { CloudArrowUpIcon, CodeBracketSquareIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import clsx from 'clsx';

export default function UploadProject() {
  const navigate = useNavigate();
  const [tab, setTab]         = useState('zip');       // 'zip' | 'github'
  const [name, setName]       = useState('');
  const [desc, setDesc]       = useState('');
  const [file, setFile]       = useState(null);
  const [ghUrl, setGhUrl]     = useState('');
  const [loading, setLoading] = useState(false);
  const [drag, setDrag]       = useState(false);

  const handleDrop = (e) => {
    e.preventDefault(); setDrag(false);
    const f = e.dataTransfer.files[0];
    if (f && f.name.endsWith('.zip')) setFile(f);
    else toast.error('Only ZIP files are allowed.');
  };

  const handleZipSubmit = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a ZIP file.'); return; }
    const fd = new FormData();
    fd.append('name', name || file.name.replace('.zip', ''));
    fd.append('description', desc);
    fd.append('zip_file', file);
    setLoading(true);
    try {
      const project = await projectService.upload(fd);
      toast.success('Project uploaded! Running analysis…');
      // Auto-run analysis
      try { await analysisService.run(project.id); } catch {}
      navigate(`/projects/${project.id}`);
    } finally { setLoading(false); }
  };

  const handleGitHubSubmit = async (e) => {
    e.preventDefault();
    if (!ghUrl) { toast.error('Enter a GitHub URL.'); return; }
    setLoading(true);
    try {
      const project = await projectService.importGitHub({ github_url: ghUrl, name, description: desc });
      toast.success('Repository imported! Running analysis…');
      // Auto-run analysis
      try { await analysisService.run(project.id); } catch {}
      navigate(`/projects/${project.id}`);
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Upload Project</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Upload a ZIP file or import a public GitHub repository for AI analysis.</p>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-dark-card rounded-xl mb-6 w-fit">
        {['zip', 'github'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={clsx('px-5 py-2 rounded-lg text-sm font-medium transition-all',
              tab === t ? 'bg-white dark:bg-dark-surface shadow text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            )}>
            {t === 'zip' ? '📦 ZIP File' : '🐙 GitHub'}
          </button>
        ))}
      </div>

      <div className="card p-8">
        {/* Shared fields */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Project Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="My Awesome App" className="form-input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description <span className="text-gray-400">(optional)</span></label>
            <textarea rows={2} value={desc} onChange={e => setDesc(e.target.value)} placeholder="Brief description…" className="form-input resize-none" />
          </div>
        </div>

        {tab === 'zip' ? (
          <form onSubmit={handleZipSubmit} className="space-y-5">
            {/* Drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById('zip-input').click()}
              className={clsx(
                'border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all',
                drag ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' : 'border-gray-300 dark:border-dark-border hover:border-blue-400'
              )}
            >
              <CloudArrowUpIcon className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              {file ? (
                <p className="text-sm font-medium text-green-600 dark:text-green-400">✓ {file.name} ({(file.size / 1024 / 1024).toFixed(1)} MB)</p>
              ) : (
                <>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Drag &amp; drop your ZIP here</p>
                  <p className="text-xs text-gray-400 mt-1">or click to browse · Max 50 MB</p>
                </>
              )}
              <input id="zip-input" type="file" accept=".zip" className="hidden"
                onChange={e => setFile(e.target.files[0])} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Uploading…' : 'Upload & Analyse'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleGitHubSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">GitHub Repository URL</label>
              <div className="flex items-center gap-2">
                <CodeBracketSquareIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <input type="url" required value={ghUrl} onChange={e => setGhUrl(e.target.value)}
                  placeholder="https://github.com/username/repo" className="form-input" />
              </div>
              <p className="text-xs text-gray-400 mt-1">Only public repositories are supported.</p>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Importing…' : 'Import & Analyse'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
