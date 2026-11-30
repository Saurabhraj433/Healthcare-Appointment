import React, { useState } from 'react';
import {
  Activity,
  Bell,
  Building2,
  CalendarCheck,
  CalendarPlus,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { StudentTab } from '../../types/clinic';
import { LiveQueuePage } from '../queue/LiveQueuePage';
import { Logo } from '../ui/Logo';
import { SimulatedDataBanner } from '../ui/SimulatedDataBanner';
import { BookAppointment } from './BookAppointment';
import { StudentOverview } from './StudentOverview';
import {
  MyAppointmentsView,
  NotificationsView,
  ProfileView,
  VisitHistoryView,
} from './StudentViews';

export const StudentDashboard: React.FC = () => {
  const {
    studentTab,
    setStudentTab,
    logout,
    profile,
    notifications,
    loginAsStaff,
    setView,
  } = useClinic();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems: {
    id: StudentTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'book',
      label: 'Book Appointment',
      icon: <CalendarPlus className="h-4 w-4" />,
    },
    {
      id: 'appointments',
      label: 'My Appointments',
      icon: <CalendarCheck className="h-4 w-4" />,
    },
    {
      id: 'queue',
      label: 'Live Queue',
      icon: <Activity className="h-4 w-4" />,
    },
    {
      id: 'history',
      label: 'Visit History',
      icon: <FileText className="h-4 w-4" />,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <Bell className="h-4 w-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: <User className="h-4 w-4" />,
    },
  ];

  const handleNavClick = (tab: StudentTab) => {
    setStudentTab(tab);
    setMobileNavOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-white/10 bg-[#0B1424] px-4 py-5">
      <div>
        <div className="border-b border-white/10 px-2 pb-5">
          <Logo size="sm" onClick={() => setView('landing')} />
        </div>

        <nav className="mt-5 space-y-1" aria-label="Student dashboard">
          {navItems.map((item) => {
            const active = studentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#2878C8]/25 to-[#20B8A5]/20 text-white ring-1 ring-[#2DD4BF]/35 shadow-sm'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className={active ? 'text-[#2DD4BF]' : 'text-slate-500'}>
                    {item.icon}
                  </span>
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active
                        ? 'bg-[#20B8A5] text-[#051815]'
                        : 'bg-[#2878C8]/25 text-[#7CC0FF]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => loginAsStaff('console')}
          className="flex w-full items-center gap-2.5 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:border-[#2DD4BF]/40 hover:bg-white/10 transition-colors"
        >
          <Building2 className="h-4 w-4 text-[#2DD4BF]" />
          Switch to Staff Console
        </button>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#070D18] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#040811]/75 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 w-64 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-clinical-grid">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070D18]/85 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="rounded-lg p-2 text-slate-200 hover:bg-white/10 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="hidden text-xs font-semibold uppercase tracking-wider text-slate-400 sm:inline">
                Student Health Portal
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:block">
                <SimulatedDataBanner compact />
              </div>

              <button
                type="button"
                onClick={() => setStudentTab('notifications')}
                className="relative rounded-xl border border-white/12 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#20B8A5] text-[10px] font-bold text-[#051815]">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setStudentTab('profile')}
                className="flex items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-2.5 py-1.5 hover:bg-white/10 transition-colors"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#2878C8] to-[#20B8A5] text-xs font-bold text-white">
                  {profile.name
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((n) => n[0]?.toUpperCase() || '')
                    .join('') || 'ST'}
                </span>
                <span className="hidden text-xs font-semibold text-white sm:inline">
                  {profile.name}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div key={studentTab} className="animate-fade-up">
            {studentTab === 'overview' && <StudentOverview />}
            {studentTab === 'book' && <BookAppointment />}
            {studentTab === 'appointments' && <MyAppointmentsView />}
            {studentTab === 'queue' && <LiveQueuePage />}
            {studentTab === 'history' && <VisitHistoryView />}
            {studentTab === 'notifications' && <NotificationsView />}
            {studentTab === 'profile' && <ProfileView />}
          </div>
        </main>
      </div>
    </div>
  );
};
