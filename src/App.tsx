import React, { useState } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AppProvider, useApp } from './context/AppContext';
import { RoleQuickSwitch } from './components/RoleQuickSwitch';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Toast } from './components/Toast';
import { Clock, LogOut } from 'lucide-react';

import { LoginPage } from './views/LoginPage';
import { DashboardView } from './views/DashboardView';
import { MessagesView } from './views/MessagesView';
import { PerformanceView } from './views/PerformanceView';
import { AssignmentsView } from './views/AssignmentsView';
import { AttendanceView } from './views/AttendanceView';
import { TimetableView } from './views/TimetableView';
import { AnnouncementsView } from './views/AnnouncementsView';
import { AdminView } from './views/AdminView';

/** Inactivity warning banner shown 1 minute before auto-logout */
const InactivityWarningBanner: React.FC = () => {
  const { showInactivityWarning, resetInactivityTimer, logout } = useApp();

  if (!showInactivityWarning) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] animate-in slide-in-from-top-2 duration-300">
      <div className="bg-amber-500 text-white px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/20 rounded-full shrink-0">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <p className="font-extrabold text-sm">Session Expiring Soon</p>
            <p className="text-xs text-amber-100 mt-0.5">
              You will be automatically logged out in <strong>1 minute</strong> due to inactivity.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={resetInactivityTimer}
            className="px-4 py-2 bg-white text-amber-700 font-extrabold text-xs rounded-xl hover:bg-amber-50 transition-colors cursor-pointer shadow-sm"
          >
            Stay Logged In
          </button>
          <button
            onClick={logout}
            className="px-4 py-2 bg-amber-700 text-white font-extrabold text-xs rounded-xl hover:bg-amber-800 transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout Now
          </button>
        </div>
      </div>
    </div>
  );
};

const MainLayout: React.FC = () => {
  const { currentTab, showInactivityWarning } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderCurrentView = () => {
    switch (currentTab) {
      case 'dashboard':     return <DashboardView />;
      case 'messages':      return <MessagesView />;
      case 'performance':   return <PerformanceView />;
      case 'assignments':   return <AssignmentsView />;
      case 'attendance':    return <AttendanceView />;
      case 'timetable':     return <TimetableView />;
      case 'announcements': return <AnnouncementsView />;
      case 'admin':         return <AdminView />;
      default:              return <DashboardView />;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col bg-slate-100/70 font-sans text-slate-800 antialiased selection:bg-indigo-500 selection:text-white ${showInactivityWarning ? 'pt-[62px]' : ''}`}>

      {/* Inactivity Warning Banner */}
      <InactivityWarningBanner />

      {/* Persona Bar */}
      <RoleQuickSwitch />

      {/* Main Header */}
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      {/* Body Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex gap-8">

        {/* Navigation Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Dynamic Main View */}
        <main className="flex-1 min-w-0">
          {renderCurrentView()}
        </main>

      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto py-5 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-medium">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-800 text-sm">Bosei Ecosystem</span>
            <span>• Integrated Real-Time School Platform</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span>Session auto-expires after 1 hour of inactivity</span>
          </div>
        </div>
      </footer>

      {/* Real-Time Push Toast Alerts */}
      <Toast />
    </div>
  );
};

const AppContent: React.FC = () => {
  const { isAuthenticated } = useApp();
  if (!isAuthenticated) return <LoginPage />;
  return <MainLayout />;
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
      <SpeedInsights />
    </AppProvider>
  );
};

export default App;
