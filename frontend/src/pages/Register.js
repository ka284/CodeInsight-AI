import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BeakerIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', username: '', first_name: '', last_name: '', password: '', password2: '' });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password2) { toast.error('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome 🎉');
      navigate('/dashboard');
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-blue-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BeakerIcon className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-gray-400 text-sm mt-1">Start analysing projects with AI</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">First Name</label>
                <input type="text" value={form.first_name} onChange={set('first_name')} placeholder="Jane"
                  className="form-input !bg-white/5 !border-white/10 !text-white !placeholder-gray-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Last Name</label>
                <input type="text" value={form.last_name} onChange={set('last_name')} placeholder="Doe"
                  className="form-input !bg-white/5 !border-white/10 !text-white !placeholder-gray-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Username</label>
              <input type="text" required value={form.username} onChange={set('username')} placeholder="janedoe"
                className="form-input !bg-white/5 !border-white/10 !text-white !placeholder-gray-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Email</label>
              <input type="email" required value={form.email} onChange={set('email')} placeholder="you@example.com"
                className="form-input !bg-white/5 !border-white/10 !text-white !placeholder-gray-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Password</label>
              <input type="password" required value={form.password} onChange={set('password')} placeholder="••••••••"
                className="form-input !bg-white/5 !border-white/10 !text-white !placeholder-gray-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Confirm Password</label>
              <input type="password" required value={form.password2} onChange={set('password2')} placeholder="••••••••"
                className="form-input !bg-white/5 !border-white/10 !text-white !placeholder-gray-500" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
