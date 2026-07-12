import React from 'react';
import { Link } from 'react-router-dom';
import { BeakerIcon, CodeBracketIcon, ShieldCheckIcon, DocumentTextIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';

const features = [
  { icon: CodeBracketIcon,   title: 'AI Code Analysis',     desc: 'Detect language, framework, dependencies, and generate a full project summary automatically.' },
  { icon: DocumentTextIcon,  title: 'Doc Generator',         desc: 'Auto-generate README, API docs, module docs, and installation guides.' },
  { icon: ShieldCheckIcon,   title: 'Security Scanner',      desc: 'Find SQL injection risks, hardcoded secrets, weak auth, and exposed endpoints.' },
  { icon: ChatBubbleLeftIcon, title: 'AI Chat Assistant',    desc: 'Ask anything about your project — architecture, flows, unused functions, and more.' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-blue-950 text-white">
      {/* Nav */}
      <nav className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <BeakerIcon className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg">CodeInsight AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-gray-300 hover:text-white transition-colors px-4 py-2">Sign in</Link>
          <Link to="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-xs font-medium mb-6">
          <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
          Powered by IBM Granite &amp; watsonx.ai
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
          Your AI{' '}
          <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Software Engineering
          </span>{' '}
          Co-Worker
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10">
          Upload any project. Get instant AI analysis, documentation, security reports, code review, architecture diagrams, and a chat assistant — all in one platform.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/register" className="btn-primary text-base px-8 py-3">Start for Free</Link>
          <Link to="/login" className="btn-secondary text-base px-8 py-3 !bg-white/10 !text-white hover:!bg-white/20">Sign In</Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card p-6 hover:border-blue-500/30 transition-all duration-200">
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
