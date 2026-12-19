import React, { useState } from 'react';
import { useLocation } from "wouter";
import { Lock, User, ArrowRight, Shield, Heart, Loader2, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useLogin, useRegister } from '@/lib/hooks';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [, setLocation] = useLocation();
  const [role, setRole] = useState<'sub' | 'dom'>('sub');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const loginMutation = useLogin();
  const registerMutation = useRegister();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Username and password are required');
      return;
    }

    try {
      if (isLogin) {
        await loginMutation.mutateAsync({ username, password });
      } else {
        await registerMutation.mutateAsync({ username, password, role });
      }
      setLocation('/');
    } catch (err: any) {
      const msg = err?.message || 'Something went wrong';
      const cleaned = msg.replace(/^\d+:\s*/, '').replace(/^"(.*)"$/, '$1');
      try {
        const parsed = JSON.parse(cleaned);
        setError(parsed.message || cleaned);
      } catch {
        setError(cleaned);
      }
    }
  };

  const isLoading = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-200 font-sans flex flex-col items-center justify-center px-4 py-10">
      <main className="w-full max-w-sm">
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-zinc-900 border border-white/10 mb-4">
            <Lock size={20} className="text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Bonded<span className="text-red-500">Ascent</span>
          </h1>
          <p className="text-zinc-500 text-xs mt-1">
            Private protocol management for paired partners
          </p>
        </header>

        <section className="bg-[#111113] border border-white/[0.08] rounded-2xl p-6 shadow-xl">
          <div
            className="grid grid-cols-2 gap-1 p-1 bg-zinc-950 rounded-lg border border-white/[0.06] mb-6"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              data-testid="tab-login"
              role="tab"
              aria-selected={isLogin}
              onClick={() => { setIsLogin(true); setError(''); }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                isLogin ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Sign in
            </button>
            <button
              data-testid="tab-register"
              role="tab"
              aria-selected={!isLogin}
              onClick={() => { setIsLogin(false); setError(''); }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                !isLogin ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div
              data-testid="text-error"
              role="alert"
              aria-live="assertive"
              className="mb-5 px-3.5 py-2.5 bg-red-950/50 border border-red-500/30 rounded-lg text-xs text-red-300 text-center"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="username" className="text-xs font-medium text-zinc-400">
                Username
              </Label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  id="username"
                  data-testid="input-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  autoComplete="username"
                  disabled={isLoading}
                  required
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg py-2.5 pl-10 pr-3.5 text-sm text-white focus:outline-none focus:border-red-500/60 transition-colors placeholder:text-zinc-600"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-medium text-zinc-400">
                Password
              </Label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  id="password"
                  data-testid="input-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  disabled={isLoading}
                  required
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg py-2.5 pl-10 pr-3.5 text-sm text-white focus:outline-none focus:border-red-500/60 transition-colors placeholder:text-zinc-600"
                />
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-2 pt-1">
                <Label className="text-xs font-medium text-zinc-400">Role</Label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    data-testid="button-role-dom"
                    type="button"
                    onClick={() => setRole('dom')}
                    aria-pressed={role === 'dom'}
                    disabled={isLoading}
                    className={`p-3 rounded-lg border flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                      role === 'dom'
                        ? 'bg-red-950/40 border-red-600/70 text-white'
                        : 'bg-zinc-950 border-white/10 text-zinc-400 hover:border-white/20'
                    }`}
                  >
                    <Crown size={18} className={role === 'dom' ? 'text-red-500' : 'text-zinc-500'} />
                    <span className="text-xs font-semibold">Dominant</span>
                    <span className="text-[10px] text-zinc-500">Master / Sub</span>
                  </button>
                  <button
                    data-testid="button-role-sub"
                    type="button"
                    onClick={() => setRole('sub')}
                    aria-pressed={role === 'sub'}
                    disabled={isLoading}
                    className={`p-3 rounded-lg border flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                      role === 'sub'
                        ? 'bg-red-950/40 border-red-600/70 text-white'
                        : 'bg-zinc-950 border-white/10 text-zinc-400 hover:border-white/20'
                    }`}
                  >
                    <Heart size={18} className={role === 'sub' ? 'text-red-500' : 'text-zinc-500'} />
                    <span className="text-xs font-semibold">Submissive</span>
                    <span className="text-[10px] text-zinc-500">Sub / Mistress</span>
                  </button>
                </div>
              </div>
            )}

            <Button
              data-testid="button-submit"
              type="submit"
              disabled={isLoading}
              className="w-full h-11 bg-red-700 hover:bg-red-600 text-white text-sm font-semibold rounded-lg transition-colors mt-2 cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <>
                  {isLogin ? 'Sign in' : 'Create account'}
                  <ArrowRight className="ml-2" size={15} />
                </>
              )}
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs">
            <button
              data-testid="link-forgot-password"
              type="button"
              onClick={() => setLocation('/reset-password')}
              className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              Forgot password?
            </button>
            <span className="text-zinc-600 flex items-center gap-1">
              <Shield size={12} className="text-red-500/70" />
              18+ Consent-first
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}
