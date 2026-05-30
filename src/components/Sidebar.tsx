import React from 'react';
import { useApp } from '../context/AppContext';
import { TabType } from '../context/AppContext';
import { 
  LayoutDashboard, 
  MessageSquare, 
  TrendingUp, 
  BookOpen, 
  CheckSquare, 
  Calendar, 
  Megaphone, 
  ShieldCheck,
  X 
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { currentTab, setCurrentTab, threads, assignments, notifications, role } = useApp();

  // Badges calculation
  const totalUnreadMessages = threads.reduce((acc, t) => acc + t.unreadCount, 0);
  const pendingAssignments = assignments.filter(a => a.status === 'pending').length;
  const unreadAlerts = notifications.filter(n => !n.read && n.type === 'announcement').length;

  const navigationItems: { id: TabType; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'messages', label: 'Parent-Teacher Chat', icon: <MessageSquare className="w-5 h-5" />, badge: totalUnreadMessages },
    { id: 'performance', label: 'Student Performance', icon: <TrendingUp className="w-5 h-5" /> },
    { id: 'assignments', label: 'Homework & Tasks', icon: <BookOpen className="w-5 h-5" />, badge: role === 'student' ? pendingAssignments : undefined },
    { id: 'attendance', label: 'Attendance Management', icon: <CheckSquare className="w-5 h-5" /> },
    { id: 'timetable', label: 'Timetable & Scheduling', icon: <Calendar className="w-5 h-5" /> },
    { id: 'announcements', label: 'School Announcements', icon: <Megaphone className="w-5 h-5" />, badge: unreadAlerts > 0 ? unreadAlerts : undefined },
    ...(role === 'admin' ? [{ id: 'admin' as TabType, label: 'School Administration', icon: <ShieldCheck className="w-5 h-5" /> }] : []),
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs md:hidden"
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
        isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}>
        
        {/* Mobile Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 md:hidden bg-slate-50">
          <span className="font-extrabold text-slate-900 text-lg">Bosei Navigation</span>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-slate-500 hover:bg-slate-200 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5">
          <div className="px-3 mb-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Main Modules</p>
          </div>

          {navigationItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 font-bold' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-white' : 'text-slate-500'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 text-xs font-extrabold rounded-full ${
                    isActive ? 'bg-white text-indigo-600' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer info box */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 m-4 rounded-2xl">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-xs font-bold text-slate-800">Real-Time Sync Active</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-snug">
            All messages, test grades, and absences instantly alert connected parents and teachers.
          </p>
        </div>

      </aside>
    </>
  );
};
