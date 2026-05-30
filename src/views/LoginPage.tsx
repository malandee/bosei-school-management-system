import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Role } from '../types';
import { 
  School, GraduationCap, Users, UserCheck, ShieldCheck, 
  LogIn, Eye, EyeOff, Mail, Lock, Sparkles
} from 'lucide-react';

const ROLE_DETAILS: { id: Role; label: string; icon: React.ReactNode; description: string; img: string }[] = [
  { 
    id: 'parent', label: 'Parent', icon: <Users className="w-8 h-8" />,
    description: 'Monitor your child\'s progress, attendance, and communicate with teachers.',
    img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150'
  },
  { 
    id: 'teacher', label: 'Teacher', icon: <GraduationCap className="w-8 h-8" />,
    description: 'Manage classes, record attendance, post homework, and chat with parents.',
    img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'
  },
  { 
    id: 'student', label: 'Student', icon: <UserCheck className="w-8 h-8" />,
    description: 'View your timetable, submit homework, check grades, and stay updated.',
    img: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150'
  },
  { 
    id: 'admin', label: 'Administrator', icon: <ShieldCheck className="w-8 h-8" />,
    description: 'Oversee school operations, manage users, and broadcast emergency alerts.',
    img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150'
  }
];

export const LoginPage: React.FC = () => {
  const { login, loginError } = useApp();

  const [selectedRole, setSelectedRole] = useState<Role>('parent');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  // Check backend server status
  useEffect(() => {
    const checkServer = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/health', { method: 'GET', mode: 'cors' });
        if (res.ok) setServerStatus('online');
        else setServerStatus('offline');
      } catch {
        setServerStatus('offline');
      }
    };
    checkServer();
    const interval = setInterval(checkServer, 10000);
    return () => clearInterval(interval);
  }, []);

  const getStatusBadge = () => {
    if (serverStatus === 'online') return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-extrabold border border-emerald-200">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />Backend Online
      </span>
    );
    if (serverStatus === 'offline') return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-[11px] font-extrabold border border-rose-200">
        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />Backend Offline
      </span>
    );
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-[11px] font-extrabold border border-amber-200">
        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />Checking...
      </span>
    );
  };

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim() || isSubmitting) return;
    setIsSubmitting(true);
    await login({ email: email.trim(), password: password.trim(), role: selectedRole });
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/70">
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col lg:flex-row min-h-[600px]">
          
          {/* Left Panel */}
          <div className="lg:w-1/2 bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 p-8 lg:p-12 text-white flex flex-col relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute left-1/3 -bottom-20 w-80 h-80 bg-violet-500/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  <School className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight">Bosei</h1>
                  <p className="text-xs text-indigo-300 font-medium">Integrated School Management</p>
                </div>
                <div className="ml-auto">{getStatusBadge()}</div>
              </div>

              <div className="mb-8">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Choose Your Portal</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-4 leading-tight">
                  One Platform.<br />Every Connection.
                </h2>
                <p className="text-indigo-200 text-sm mt-3 leading-relaxed max-w-md">
                  Select your role and sign in to access your personalized school management dashboard.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 flex-1">
                {ROLE_DETAILS.map((r) => {
                  const isActive = selectedRole === r.id;
                  return (
                    <button key={r.id} onClick={() => handleRoleSelect(r.id)}
                      className={`p-4 rounded-2xl text-left transition-all duration-300 cursor-pointer border ${
                        isActive ? 'bg-indigo-600/80 border-indigo-400 shadow-lg shadow-indigo-500/20 scale-[1.02]' : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                      }`}>
                      <div className={`mb-3 ${isActive ? 'text-white' : 'text-indigo-300'}`}>{r.icon}</div>
                      <h3 className={`font-extrabold text-sm mb-1 ${isActive ? 'text-white' : 'text-indigo-200'}`}>{r.label}</h3>
                      <p className="text-[10px] text-indigo-300/70 leading-snug line-clamp-2">{r.description}</p>
                      {isActive && <div className="mt-2 text-[10px] text-indigo-200 font-bold">✓ Selected</div>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel - Login Form */}
          <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
            <div className="max-w-sm mx-auto w-full">
              
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-50 border-4 border-white shadow-lg mb-4 overflow-hidden">
                  <img src={ROLE_DETAILS.find(r => r.id === selectedRole)?.img} alt={selectedRole} className="w-full h-full object-cover" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 capitalize">{selectedRole} Sign In</h2>
                <p className="text-xs text-slate-500 mt-1">{ROLE_DETAILS.find(r => r.id === selectedRole)?.description}</p>
              </div>

              {serverStatus === 'offline' && (
                <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 text-xs font-extrabold">!</div>
                    <div>
                      <p className="text-sm font-bold text-rose-900">Backend Server is Offline</p>
                      <p className="text-xs text-rose-700 mt-1 leading-relaxed">
                        The Node.js backend is not running. To use all features, start the server:
                      </p>
                      <code className="block mt-2 p-2 bg-rose-100 rounded-lg text-[11px] font-mono text-rose-900 font-bold">
                        npm run server
                      </code>
                      <p className="text-[10px] text-rose-600 mt-2">
                        Ensure MySQL is running and <strong>server/.env</strong> has correct DB credentials.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex flex-wrap gap-2 mb-2">
                  {(['parent', 'teacher', 'student', 'admin'] as Role[]).map(r => (
                    <button key={r} type="button" onClick={() => handleRoleSelect(r)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold capitalize transition-all cursor-pointer ${
                        selectedRole === r ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}>
                      {r === 'parent' ? '👪 ' : r === 'teacher' ? '👨‍🏫 ' : r === 'student' ? '🎓 ' : '🛡️ '}{r}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    <div className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /><span>Email Address</span></div>
                  </label>
                  <div className="relative">
                    <input type="email" required placeholder="Enter your school email" value={email} onChange={e => setEmail(e.target.value)}
                      className="w-full p-3.5 pl-12 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 font-medium focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:bg-white transition-all" />
                    <Mail className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    <div className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-slate-400" /><span>Password</span></div>
                  </label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} required placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)}
                      className="w-full p-3.5 pl-12 pr-12 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 font-medium focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:bg-white transition-all" />
                    <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 text-[11px] font-extrabold mt-0.5">!</div>
                    <p className="text-xs font-medium text-rose-800 leading-relaxed">{loginError}</p>
                  </div>
                )}

                <button type="submit" disabled={!email.trim() || !password.trim() || isSubmitting}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold py-3.5 rounded-2xl text-sm transition-all shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 group cursor-pointer">
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Connecting to Server...</span>
                    </div>
                  ) : (
                    <><LogIn className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" /><span>Sign In to Bosei</span></>
                  )}
                </button>
              </form>

            </div>
          </div>
        </div>
      </div>

      <footer className="py-4 text-center text-xs text-slate-500 bg-white/80 border-t border-slate-200">
        <span className="font-bold text-slate-700">Bosei Ecosystem</span> — Secure login with real-time database sync.
      </footer>
    </div>
  );
};
