'use client';

import React, { useState } from 'react';
import { useFlow } from '@/context/FlowContext';
import { Sparkles, ArrowRight, ShieldCheck, Laptop, AlertCircle } from 'lucide-react';

export const AuthCover: React.FC = () => {
  const { login, loginWithSupabase, registerWithSupabase, authError } = useFlow();

  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleQuickSandboxAccess = () => {
    setLoading(true);
    setTimeout(() => {
      login('founder@flowmind.io', 'Alex Rivera');
      setLoading(false);
    }, 800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setLoading(true);

    if (isRegistering) {
      await registerWithSupabase(email, password, name);
    } else {
      await loginWithSupabase(email, password);
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-300 font-sans">
      <div className="hidden lg:flex lg:w-1/2 p-12 flex-col justify-between border-r border-zinc-900 bg-gradient-to-br from-zinc-950 via-zinc-900 to-indigo-950/20 relative overflow-hidden select-none">
        <div className="absolute top-1/4 -left-1/4 w-[500px] h-[500px] rounded-full bg-violet-600/10 filter blur-[120px]" />
        <div className="flex items-center gap-2 z-10">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold tracking-tight shadow-[0_0_20px_rgba(124,58,237,0.35)]">
            FM
          </div>
          <span className="text-zinc-100 font-semibold tracking-wide text-sm">FlowMind Startup Hub</span>
        </div>
        <div className="space-y-6 z-10 max-w-md">
          <h2 className="text-zinc-100 text-[26px] font-bold tracking-tight leading-tight">
            Infinite whiteboard mapping meets marketing performance metrics.
          </h2>
          <p className="text-zinc-400 text-xs leading-relaxed font-normal">
            Build, test, and align client marketing structures. Connect complex nodes, track team tasks, and orchestrate campaigns with Gemini AI growth assistance.
          </p>
          <div className="pt-6 grid grid-cols-2 gap-4">
            <div className="p-3.5 bg-zinc-900/50 rounded-xl border border-zinc-800">
              <ShieldCheck size={16} className="text-indigo-400 mb-1" />
              <p className="text-zinc-200 text-xs font-semibold leading-relaxed">Supabase Protected</p>
              <p className="text-[10px] text-zinc-500 leading-normal">Fully integrated Row-Level Security.</p>
            </div>
            <div className="p-3.5 bg-zinc-900/50 rounded-xl border border-zinc-800">
              <Laptop size={16} className="text-violet-400 mb-1" />
              <p className="text-zinc-200 text-xs font-semibold leading-relaxed">Infinite Canvas</p>
              <p className="text-[10px] text-zinc-500 leading-normal">Draggable nodes & SVG connectors.</p>
            </div>
          </div>
        </div>
        <div className="text-[11px] text-zinc-650 font-mono z-10">
          &copy; 2026 FlowMind Inc. All parameters Vercel and Supabase cloud-ready.
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center p-6 relative">
        <div className="w-full max-w-sm space-y-6">
          <div className="text-center space-y-2 select-none">
            <h3 className="text-zinc-100 text-[22px] font-bold tracking-tight">
              {isRegistering ? 'Create your SaaS account' : 'Sign in to workspace'}
            </h3>
            <p className="text-xs text-zinc-500">
              {isRegistering
                ? "Gain instant access to FlowMind's interactive funnel builder"
                : 'Orchestrate your campaign metrics on infinite whiteboard layers'}
            </p>
          </div>

          {authError && (
            <div className="bg-rose-950/20 border border-rose-900/30 rounded-lg p-3 flex items-start gap-2">
              <AlertCircle size={14} className="text-rose-400 mt-0.5 shrink-0" />
              <p className="text-[11px] text-rose-300">{authError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegistering && (
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-900 text-zinc-200 text-xs py-2 px-3 rounded border border-zinc-800 focus:outline-none focus:border-indigo-500 placeholder-zinc-700"
                />
              </div>
            )}
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Work Email</label>
              <input
                type="email"
                required
                placeholder="founder@flowmind.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-900 text-zinc-200 text-xs py-2 px-3 rounded border border-zinc-800 focus:outline-none focus:border-indigo-500 placeholder-zinc-700"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Password</label>
              <input
                type="password"
                required
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-900 text-zinc-200 text-xs py-2 px-3 rounded border border-zinc-800 focus:outline-none focus:border-indigo-500 placeholder-zinc-700"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs py-2 px-4 rounded-lg cursor-pointer flex items-center justify-center gap-1.5 transition-colors shadow-sm pt-2.5 pb-2.5 mt-6"
            >
              {loading ? (
                <span className="w-4 h-4 rounded-full border-2 border-white/50 border-t-white animate-spin" />
              ) : (
                <>
                  <span>{isRegistering ? 'Register Account' : 'Access Console'}</span>
                  <ArrowRight size={13} className="text-indigo-200" />
                </>
              )}
            </button>
          </form>

          <div className="relative pt-2 select-none">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-900" />
            </div>
            <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-wider">
              <span className="px-3 bg-zinc-950 text-zinc-500 font-mono">Fast trial options</span>
            </div>
          </div>

          <button
            onClick={handleQuickSandboxAccess}
            className="w-full bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 font-semibold text-xs py-2 px-4 rounded-lg cursor-pointer flex items-center justify-center gap-2 transition-all group"
          >
            <Sparkles size={13} className="text-violet-400 group-hover:animate-bounce" />
            <span>Autofill Sandbox Profile (No Password)</span>
          </button>

          <div className="text-center pt-2 select-none">
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              {isRegistering
                ? 'Already have an account? Sign in here'
                : "Don't possess credentials? Create guest profile"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
