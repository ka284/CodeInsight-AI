import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { chatService } from '../services/projectService';
import { Spinner } from '../components/common/UIComponents';
import { PaperAirplaneIcon, PlusIcon } from '@heroicons/react/24/outline';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const SUGGESTIONS = [
  'Explain this project overall.',
  'What is the authentication flow?',
  'Where is the database logic?',
  'Which files are most important?',
  'How can performance be improved?',
  'Which functions appear unused?',
];

export default function AiChat() {
  const { id } = useParams();
  const [sessions,  setSessions]  = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [messages,  setMessages]  = useState([]);
  const [input,     setInput]     = useState('');
  const [sending,   setSending]   = useState(false);
  const [loading,   setLoading]   = useState(true);
  const bottomRef = useRef(null);

  // Load sessions
  useEffect(() => {
    chatService.getSessions(id)
      .then(data => {
        const list = data.results || data;
        setSessions(list);
        if (list.length > 0) selectSession(list[0].id);
        else setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const selectSession = async (sid) => {
    setLoading(true);
    setSessionId(sid);
    try {
      const data = await chatService.getMessages(id, sid);
      setMessages(data.results || data);
    } finally { setLoading(false); }
  };

  const newSession = async () => {
    const s = await chatService.createSession(id, { title: 'New Chat' });
    setSessions(p => [s, ...p]);
    setSessionId(s.id);
    setMessages([]);
  };

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || sending) return;
    if (!sessionId) { toast.error('Create a chat session first.'); return; }

    // Optimistic user bubble
    const userMsg = { id: Date.now(), role: 'user', content: msg };
    setMessages(p => [...p, userMsg]);
    setInput('');
    setSending(true);

    try {
      const reply = await chatService.sendMessage(id, sessionId, msg);
      setMessages(p => [...p.filter(m => m.id !== userMsg.id), userMsg, reply]);
    } catch { } finally { setSending(false); }
  };

  // Scroll to bottom on new message
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4 animate-fade-in">
      {/* Session list */}
      <aside className="w-56 flex-shrink-0 flex flex-col gap-2">
        <button onClick={newSession} className="btn-primary w-full gap-2 justify-center">
          <PlusIcon className="w-4 h-4" /> New Chat
        </button>
        <div className="flex-1 overflow-y-auto space-y-1">
          {sessions.map(s => (
            <button key={s.id} onClick={() => selectSession(s.id)}
              className={clsx('w-full text-left px-3 py-2 rounded-xl text-sm transition-all',
                s.id === sessionId ? 'bg-primary-600 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'
              )}>
              {s.title}
            </button>
          ))}
        </div>
      </aside>

      {/* Chat window */}
      <div className="flex-1 card flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {loading ? (
            <div className="flex justify-center py-10"><Spinner /></div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">Ask anything about your project</p>
              <div className="grid grid-cols-2 gap-2 mt-4 max-w-md">
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => send(s)}
                    className="text-left text-xs p-3 bg-gray-100 dark:bg-white/5 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors text-gray-600 dark:text-gray-400">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map(m => (
              <div key={m.id} className={clsx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={clsx('max-w-[75%] rounded-2xl px-4 py-3 text-sm',
                  m.role === 'user'
                    ? 'bg-primary-600 text-white rounded-br-sm'
                    : 'bg-gray-100 dark:bg-dark-card text-gray-800 dark:text-gray-200 rounded-bl-sm'
                )}>
                  {m.role === 'assistant'
                    ? <ReactMarkdown className="prose prose-sm dark:prose-invert max-w-none">{m.content}</ReactMarkdown>
                    : m.content
                  }
                </div>
              </div>
            ))
          )}
          {sending && (
            <div className="flex justify-start">
              <div className="bg-gray-100 dark:bg-dark-card rounded-2xl rounded-bl-sm px-4 py-3">
                <span className="flex gap-1">
                  {[0,1,2].map(i => <span key={i} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                </span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 dark:border-dark-border p-4">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              placeholder="Ask about your project…"
              className="form-input flex-1"
              disabled={sending}
            />
            <button onClick={() => send()} disabled={sending || !input.trim()} className="btn-primary px-4">
              <PaperAirplaneIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
