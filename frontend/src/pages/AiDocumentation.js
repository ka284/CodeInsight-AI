import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { documentationService } from '../services/projectService';
import { Spinner, EmptyState, CodeBlock } from '../components/common/UIComponents';
import { DocumentTextIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

const TABS = ['README', 'API Docs', 'Installation'];

export default function AiDocumentation() {
  const { id } = useParams();
  const [doc, setDoc]         = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGen]  = useState(false);
  const [tab, setTab]         = useState('README');

  useEffect(() => {
    documentationService.get(id)
      .then(setDoc)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const generate = async () => {
    setGen(true);
    try {
      const d = await documentationService.generate(id);
      setDoc(d);
      toast.success('Documentation generated!');
    } finally { setGen(false); }
  };

  const downloadMd = () => {
    if (!doc?.readme) return;
    const blob = new Blob([doc.readme], { type: 'text/markdown' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'README.md'; a.click();
  };

  const downloadPdf = async () => {
    try {
      const blob = await documentationService.pdf(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'documentation.pdf'; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('PDF download failed.'); }
  };

  const content = tab === 'README' ? doc?.readme : tab === 'API Docs' ? doc?.api_docs : doc?.installation_guide;

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Documentation</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Auto-generated documentation for your project.</p>
        </div>
        <div className="flex gap-2">
          {doc && (<>
            <button onClick={downloadMd} className="btn-secondary gap-2">
              <ArrowDownTrayIcon className="w-4 h-4" /> Markdown
            </button>
            <button onClick={downloadPdf} className="btn-secondary gap-2">
              <ArrowDownTrayIcon className="w-4 h-4" /> PDF
            </button>
          </>)}
          <button onClick={generate} disabled={generating} className="btn-primary gap-2">
            {generating ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating…</> : '✨ Generate Docs'}
          </button>
        </div>
      </div>

      {!doc ? (
        <EmptyState icon={DocumentTextIcon} title="No documentation yet"
          message="Click 'Generate Docs' to create AI-powered documentation for this project." />
      ) : (
        <>
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-gray-100 dark:bg-dark-card rounded-xl w-fit">
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  tab === t ? 'bg-white dark:bg-dark-surface shadow text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                }`}>
                {t}
              </button>
            ))}
          </div>

          <div className="card p-8 prose prose-slate dark:prose-invert max-w-none">
            {content ? <ReactMarkdown>{content}</ReactMarkdown> : <p className="text-gray-400">No content for this section.</p>}
          </div>
        </>
      )}
    </div>
  );
}
