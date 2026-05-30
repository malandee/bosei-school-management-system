import React from 'react';
import { useApp } from '../context/AppContext';
import { Role } from '../types';
import { ShieldCheck, GraduationCap, Users, UserCheck } from 'lucide-react';

export const RoleQuickSwitch: React.FC = () => {
  const { role, setRole, user } = useApp();

  const roleOptions: { id: Role; label: string; icon: React.ReactNode; desc: string }[] = [
    { 
      id: 'parent', 
      label: 'Parent', 
      icon: <Users className="w-4 h-4" />,
      desc: 'Instant alerts, attendance notifications, fee portal'
    },
    { 
      id: 'teacher', 
      label: 'Teacher', 
      icon: <GraduationCap className="w-4 h-4" />,
      desc: 'Mark attendance, post homework, grade tests, chat'
    },
    { 
      id: 'student', 
      label: 'Student', 
      icon: <UserCheck className="w-4 h-4" />,
      desc: 'Submit homework, view timetable & grades'
    },
    { 
      id: 'admin', 
      label: 'Administrator', 
      icon: <ShieldCheck className="w-4 h-4" />,
      desc: 'Broadcast emergency notices, fee oversight'
    },
  ];

  return (
    <div className="bg-slate-900 text-white border-b border-slate-800 px-4 py-2 text-sm shadow-inner">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center bg-indigo-500 text-white font-bold px-2 py-0.5 rounded text-xs uppercase tracking-wider animate-pulse">
            Live Scenario
          </span>
          <span className="text-slate-300 font-medium text-xs md:text-sm">
            Active Persona: <strong className="text-indigo-400 font-bold">{user.name}</strong> ({user.badgeText})
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <span className="text-slate-400 text-xs uppercase font-bold mr-1 hidden lg:inline">Switch Role:</span>
          {roleOptions.map(r => {
            const isActive = role === r.id;
            return (
              <button
                key={r.id}
                onClick={() => setRole(r.id)}
                title={r.desc}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30 scale-105' 
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {r.icon}
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
