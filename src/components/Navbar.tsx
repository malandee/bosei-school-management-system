import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Bell, CheckCheck, Menu, School, AlertTriangle, Calendar, MessageSquare, DollarSign, Award, LogOut } from 'lucide-react';
import { NotificationItem } from '../types';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, notifications, markNotificationRead, markAllNotificationsRead, role, setCurrentTab, logout } = useApp();
  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read && (n.targetRole === role || n.targetRole === 'all' || !n.targetRole)).length;
  const filteredNotifs = notifications.filter(n => n.targetRole === role || n.targetRole === 'all' || !n.targetRole);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNotifIcon = (type: NotificationItem['type']) => {
    switch(type) {
      case 'attendance': return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case 'grade': return <Award className="w-4 h-4 text-emerald-500" />;
      case 'message': return <MessageSquare className="w-4 h-4 text-blue-500" />;
      case 'fee': return <DollarSign className="w-4 h-4 text-purple-500" />;
      case 'announcement': return <Calendar className="w-4 h-4 text-indigo-500" />;
      default: return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  const handleNotifClick = (notif: NotificationItem) => {
    markNotificationRead(notif.id);
    setShowNotifs(false);
    if (notif.type === 'message') setCurrentTab('messages');
    else if (notif.type === 'grade') setCurrentTab('performance');
    else if (notif.type === 'attendance') setCurrentTab('attendance');
    // Removed fee tab
    else if (notif.type === 'announcement') setCurrentTab('announcements');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        
        {/* Left Side: Logo & Sidebar toggle */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            title="Toggle Menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div 
            onClick={() => setCurrentTab('dashboard')} 
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <School className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-1">
                Bosei <span className="text-xs bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full ml-1">Ecosystem</span>
              </span>
              <p className="text-xs text-slate-500 hidden sm:block font-medium">Integrated School Management</p>
            </div>
          </div>
        </div>

        {/* Right Side: Notifications & User profile */}
        <div className="flex items-center gap-4">
          
          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="relative p-2 rounded-full text-slate-600 hover:text-indigo-600 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-rose-500 text-white font-bold text-xs rounded-full flex items-center justify-center animate-bounce shadow-xs">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Bell className="w-4 h-4 text-indigo-600" />
                    <span>Real-Time Notifications</span>
                  </h3>
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {filteredNotifs.length === 0 ? (
                    <div className="px-4 py-8 text-center text-slate-500 text-sm">
                      No notifications right now.
                    </div>
                  ) : (
                    filteredNotifs.map(notif => (
                      <div 
                        key={notif.id}
                        onClick={() => handleNotifClick(notif)}
                        className={`px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer flex items-start gap-3 ${!notif.read ? 'bg-indigo-50/50' : ''}`}
                      >
                        <div className="mt-1 p-2 bg-white rounded-lg border border-slate-200 shadow-xs">
                          {getNotifIcon(notif.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900 truncate">{notif.title}</p>
                            <span className="text-[10px] font-medium text-slate-400 shrink-0">{notif.timestamp}</span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{notif.message}</p>
                        </div>
                        {!notif.read && (
                          <div className="w-2 h-2 rounded-full bg-indigo-600 self-center shrink-0" />
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div className="p-2 border-t border-slate-100 text-center">
                  <span className="text-[11px] text-slate-400 font-medium">Bosei Real-Time Messaging & Cloud Sync</span>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Info */}
          <div className="flex items-center gap-2 sm:gap-3 pl-3 border-l border-slate-200">
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="w-9 h-9 rounded-full object-cover border-2 border-indigo-600 shadow-xs" 
            />
            <div className="hidden lg:block text-left">
              <div className="text-sm font-bold text-slate-900 leading-none">{user.name}</div>
              <div className="text-xs font-semibold text-indigo-600 capitalize mt-1">{user.role} Portal</div>
            </div>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="ml-1 sm:ml-2 p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer group"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </button>
          </div>

        </div>

      </div>
    </header>
  );
};
