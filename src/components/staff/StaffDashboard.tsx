import React, { useState } from 'react';
import {
  Activity,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  GraduationCap,
  LogOut,
  Menu,
  Megaphone,
  PlusCircle,
  Search,
  SkipForward,
  Stethoscope,
  Ticket,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { DepartmentId, DoctorStatus, StaffTab } from '../../types/clinic';
import { DoctorAvatar } from '../ui/DoctorAvatar';
import { Logo } from '../ui/Logo';
import { PulseWave, RadarDot, SpotlightCard } from '../ui/MotionPrimitives';
import { SimulatedDataBanner } from '../ui/SimulatedDataBanner';
import { AppointmentStatusBadge, DoctorStatusBadge } from '../ui/StatusBadge';

export const StaffDashboard: React.FC = () => {
  const {
    staffTab,
    setStaffTab,
    departments,
    doctors,
    appointments,
    getQueueStats,
    callNextToken,
    completeCurrentToken,
    skipCurrentToken,
    recallCurrentToken,
    toggleDoctorStatus,
    issueWalkInToken,
    cancelAppointment,
    loginAsStudent,
    logout,
    setView,
  } = useClinic();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeDept, setActiveDept] = useState<DepartmentId>('general');
  const [toastMessage, setToastMessage] = useState<string>('');
  const [apptSearch, setApptSearch] = useState('');
  const [walkInForm, setWalkInForm] = useState({
    departmentId: 'general' as DepartmentId,
    doctorId: 'doc-1',
    patientName: '',
    studentId: '',
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const deptStats = getQueueStats(activeDept);
  const activeDeptDoctors = doctors.filter((d) => d.departmentId === activeDept);

  const handleCallNext = () => {
    const called = callNextToken(activeDept);
    if (called) {
      showToast(`Called token ${called.tokenNumber} (${called.patientName}) to ${called.room}`);
    } else {
      showToast(
        `Completed current consultation in ${deptStats.department.name}. Queue is now clear.`
      );
    }
  };

  const handleWalkInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInForm.patientName.trim() || !walkInForm.studentId.trim()) return;
    const entry = issueWalkInToken(
      walkInForm.departmentId,
      walkInForm.doctorId,
      walkInForm.patientName,
      walkInForm.studentId
    );
    showToast(`Issued walk-in token ${entry.tokenNumber} for ${entry.patientName}`);
    setWalkInForm((p) => ({ ...p, patientName: '', studentId: '' }));
    setActiveDept(walkInForm.departmentId);
    setStaffTab('console');
  };

  const navItems: { id: StaffTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'console',
      label: 'Queue Control Console',
      icon: <Megaphone className="h-4 w-4" />,
    },
    {
      id: 'appointments',
      label: 'All Appointments',
      icon: <CalendarCheck className="h-4 w-4" />,
    },
    {
      id: 'doctors',
      label: 'Doctor Availability',
      icon: <Stethoscope className="h-4 w-4" />,
    },
    {
      id: 'walkin',
      label: 'Issue Walk-in Token',
      icon: <UserPlus className="h-4 w-4" />,
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-white/10 bg-[#0B1424] px-4 py-5 text-white">
      <div>
        <div className="border-b border-white/10 px-2 pb-5">
          <Logo size="sm" onClick={() => setView('landing')} />
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#2DD4BF]/30 bg-[#20B8A5]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#2DD4BF]">
            <RadarDot color="teal" />
            Clinic Staff Portal
          </span>
        </div>

        <nav className="mt-5 space-y-1" aria-label="Staff dashboard">
          {navItems.map((item) => {
            const active = staffTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setStaffTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#2878C8]/25 to-[#20B8A5]/20 text-white ring-1 ring-[#2DD4BF]/35 shadow-sm'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className={active ? 'text-[#2DD4BF]' : 'text-slate-500'}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => loginAsStudent('queue')}
          className="flex w-full items-center gap-2.5 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-white hover:border-[#2DD4BF]/40 hover:bg-white/10 transition-colors"
        >
          <GraduationCap className="h-4 w-4 text-[#2DD4BF]" />
          Preview Student Live Queue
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

      {/* Mobile Drawer */}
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
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col bg-clinical-grid">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070D18]/85 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="rounded-lg p-2 text-slate-200 hover:bg-white/10 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h2 className="font-display text-sm font-bold text-white sm:text-base">
                  Health Centre Operations Desk
                </h2>
                <p className="hidden text-xs text-slate-400 sm:block">
                  Actions here update the Student Live Queue immediately
                </p>
              </div>
            </div>

            <div className="hidden md:block">
              <SimulatedDataBanner compact />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {toastMessage && (
            <div className="animate-fade-up flex items-center justify-between rounded-xl border border-[#2DD4BF]/35 bg-[#20B8A5]/15 px-4 py-3 text-sm font-medium text-[#2DD4BF]">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                {toastMessage}
              </span>
              <button
                type="button"
                onClick={() => setToastMessage('')}
                className="text-xs font-semibold hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          <div key={staffTab} className="animate-fade-up">
            {/* TAB 1: QUEUE CONTROL CONSOLE */}
            {staffTab === 'console' && (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  {departments.map((dept) => {
                    const s = getQueueStats(dept.id);
                    const active = activeDept === dept.id;
                    return (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => setActiveDept(dept.id)}
                        className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all ${
                          active
                            ? 'border-[#2DD4BF]/50 bg-gradient-to-r from-[#2878C8]/25 to-[#20B8A5]/25 text-white shadow-sm'
                            : 'border-white/10 bg-[#0E1A2D] text-slate-300 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <span>{dept.name}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                            active
                              ? 'bg-[#20B8A5] text-[#051815] font-bold'
                              : 'bg-white/8 text-slate-300'
                          }`}
                        >
                          {s.waitingList.length} waiting
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Left: Call Next Token Control Card */}
                  <div className="space-y-6 lg:col-span-7">
                    <SpotlightCard hoverable={false} className="overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#10203A] px-6 py-4">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Active Desk · {deptStats.department.room}
                          </p>
                          <h3 className="font-display text-lg font-bold text-white">
                            {deptStats.department.name}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <PulseWave className="hidden sm:block h-6 w-24" />
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2DD4BF]/30 bg-[#20B8A5]/15 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
                            <Activity className="h-3.5 w-3.5" />
                            {activeDeptDoctors[0]?.name}
                          </span>
                        </div>
                      </div>

                      <div className="p-6">
                        <div className="rounded-2xl border border-white/12 bg-[#070D18]/85 p-6">
                          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Currently Serving Token
                              </p>
                              <p
                                key={deptStats.currentlyServing?.tokenNumber ?? 'empty'}
                                className="animate-token-pop mt-1 font-display text-5xl font-extrabold tabular-nums text-white"
                              >
                                {deptStats.currentlyServing?.tokenNumber ?? 'None'}
                              </p>
                              {deptStats.currentlyServing ? (
                                <p className="mt-2 text-sm font-medium text-slate-300">
                                  {deptStats.currentlyServing.patientName} ·{' '}
                                  <span className="tabular-nums text-slate-400">
                                    {deptStats.currentlyServing.studentId}
                                  </span>
                                </p>
                              ) : (
                                <p className="mt-2 text-sm text-slate-400">
                                  Ready to call the next waiting student.
                                </p>
                              )}
                            </div>

                            <div className="flex flex-col gap-2">
                              <button
                                type="button"
                                onClick={handleCallNext}
                                disabled={
                                  !deptStats.currentlyServing &&
                                  deptStats.waitingList.length === 0
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#20B8A5]/25 hover:brightness-110 disabled:opacity-40 transition-all"
                              >
                                <Megaphone className="h-4 w-4" />
                                Call Next Token
                              </button>

                              {deptStats.currentlyServing && (
                                <div className="grid grid-cols-3 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      recallCurrentToken(activeDept);
                                      showToast(
                                        `Recalled ${deptStats.currentlyServing?.tokenNumber}`
                                      );
                                    }}
                                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                                  >
                                    <BellRing className="h-3.5 w-3.5 text-[#3B93F2]" />
                                    Recall
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      completeCurrentToken(activeDept);
                                      showToast('Marked current token completed');
                                    }}
                                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#2DD4BF]/30 bg-[#20B8A5]/15 px-2.5 py-2 text-xs font-semibold text-[#2DD4BF] hover:bg-[#20B8A5]/25"
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Done
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      skipCurrentToken(activeDept);
                                      showToast('Skipped current token and called next');
                                    }}
                                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-amber-400/30 bg-amber-500/15 px-2.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
                                  >
                                    <SkipForward className="h-3.5 w-3.5" />
                                    Skip
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-[#070D18]/60 px-4 py-3 text-xs">
                          <span className="font-semibold text-slate-400">
                            NEXT IN LINE:
                          </span>
                          {deptStats.waitingList[0] ? (
                            <span className="font-bold text-[#2DD4BF] tabular-nums">
                              {deptStats.waitingList[0].tokenNumber} —{' '}
                              {deptStats.waitingList[0].patientName}
                            </span>
                          ) : (
                            <span className="text-slate-500">Queue empty</span>
                          )}
                        </div>
                      </div>
                    </SpotlightCard>

                    <SpotlightCard className="p-6">
                      <h4 className="font-display text-sm font-bold text-white">
                        Recently Served ({deptStats.department.name})
                      </h4>
                      <div className="mt-3 space-y-2">
                        {deptStats.recentlyServed.length === 0 ? (
                          <p className="text-xs text-slate-400">No tokens served yet.</p>
                        ) : (
                          deptStats.recentlyServed.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070D18]/75 px-3.5 py-2 text-xs"
                            >
                              <span className="font-semibold text-white tabular-nums">
                                {item.tokenNumber} · {item.patientName}
                              </span>
                              <span className="text-slate-400">
                                {item.status} ({item.completedAt || item.servedAt})
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </SpotlightCard>
                  </div>

                  {/* Right: Waiting Queue List */}
                  <div className="lg:col-span-5">
                    <SpotlightCard className="p-6">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-base font-bold text-white">
                          Waiting Queue ({deptStats.waitingList.length})
                        </h3>
                        <Users className="h-4 w-4 text-[#2DD4BF]" />
                      </div>

                      <div className="mt-4 space-y-2.5">
                        {deptStats.waitingList.length === 0 ? (
                          <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-xs text-slate-400">
                            No students waiting in {deptStats.department.name}.
                          </div>
                        ) : (
                          deptStats.waitingList.map((entry, idx) => (
                            <div
                              key={entry.id}
                              className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070D18]/75 px-4 py-3"
                            >
                              <div className="flex items-center gap-3">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-xs font-bold tabular-nums text-slate-300">
                                  {idx + 1}
                                </span>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-display text-sm font-bold tabular-nums text-white">
                                      {entry.tokenNumber}
                                    </span>
                                    {entry.isWalkIn && (
                                      <span className="rounded border border-amber-400/30 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                                        Walk-in
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-slate-400">
                                    {entry.patientName} · {entry.studentId}
                                  </p>
                                </div>
                              </div>
                              <span className="text-xs font-medium text-slate-500 tabular-nums">
                                {entry.joinedAt}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </SpotlightCard>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ALL APPOINTMENTS */}
            {staffTab === 'appointments' && (
              <SpotlightCard hoverable={false} className="overflow-hidden">
                <div className="flex flex-col justify-between gap-3 border-b border-white/10 p-6 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      Clinic Appointments Registry
                    </h3>
                    <p className="text-xs text-slate-400">
                      All student bookings and walk-in registrations
                    </p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={apptSearch}
                      onChange={(e) => setApptSearch(e.target.value)}
                      placeholder="Filter by token or student..."
                      className="w-full rounded-xl border border-white/12 bg-[#070D18] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#070D18]/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-6 py-3.5">Token</th>
                        <th className="px-6 py-3.5">Student</th>
                        <th className="px-6 py-3.5">Department / Doctor</th>
                        <th className="px-6 py-3.5">Date &amp; Slot</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {appointments
                        .filter(
                          (a) =>
                            a.tokenNumber
                              .toLowerCase()
                              .includes(apptSearch.toLowerCase()) ||
                            a.patientName
                              .toLowerCase()
                              .includes(apptSearch.toLowerCase()) ||
                            a.studentId.toLowerCase().includes(apptSearch.toLowerCase())
                        )
                        .map((apt) => {
                          const doc = doctors.find((d) => d.id === apt.doctorId);
                          const dept = departments.find((d) => d.id === apt.departmentId);
                          return (
                            <tr key={apt.id} className="hover:bg-white/[0.03]">
                              <td className="px-6 py-4 font-display font-bold tabular-nums text-[#2DD4BF]">
                                {apt.tokenNumber}
                              </td>
                              <td className="px-6 py-4">
                                <p className="font-semibold text-white">
                                  {apt.patientName}
                                </p>
                                <p className="text-[11px] text-slate-500 tabular-nums">
                                  {apt.studentId}
                                </p>
                              </td>
                              <td className="px-6 py-4">
                                <p className="font-medium text-white">{dept?.name}</p>
                                <p className="text-[11px] text-slate-400">{doc?.name}</p>
                              </td>
                              <td className="px-6 py-4 tabular-nums text-slate-300">
                                {apt.date} · {apt.timeSlot}
                              </td>
                              <td className="px-6 py-4">
                                <AppointmentStatusBadge status={apt.status} />
                              </td>
                              <td className="px-6 py-4 text-right">
                                {(apt.status === 'Upcoming' ||
                                  apt.status === 'In Queue') && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      cancelAppointment(apt.id);
                                      showToast(`Cancelled ${apt.tokenNumber}`);
                                    }}
                                    className="font-semibold text-rose-400 hover:underline"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </SpotlightCard>
            )}

            {/* TAB 3: DOCTOR AVAILABILITY */}
            {staffTab === 'doctors' && (
              <div className="space-y-4">
                <SpotlightCard className="p-6">
                  <h3 className="font-display text-lg font-bold text-white">
                    Manage Doctor Availability
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Status updates reflect immediately on the public landing page and student booking flow.
                  </p>
                </SpotlightCard>

                <div className="grid gap-4 md:grid-cols-2">
                  {doctors.map((doc) => {
                    const dept = departments.find((d) => d.id === doc.departmentId);
                    return (
                      <SpotlightCard key={doc.id} className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <DoctorAvatar doctor={doc} size="md" />
                            <div>
                              <h4 className="font-display text-sm font-bold text-white">
                                {doc.name}
                              </h4>
                              <p className="text-xs text-[#3B93F2]">
                                {dept?.name} · {doc.room}
                              </p>
                            </div>
                          </div>
                          <DoctorStatusBadge status={doc.status} />
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                          {(
                            ['Available', 'In Consultation', 'On Break'] as DoctorStatus[]
                          ).map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => {
                                toggleDoctorStatus(doc.id, status);
                                showToast(`${doc.name} set to ${status}`);
                              }}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                                doc.status === status
                                  ? 'border-[#2DD4BF] bg-[#20B8A5] text-[#051815]'
                                  : 'border-white/12 bg-white/5 text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </SpotlightCard>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: ISSUE WALK-IN TOKEN */}
            {staffTab === 'walkin' && (
              <div className="mx-auto max-w-xl">
                <SpotlightCard hoverable={false} className="p-6">
                  <form onSubmit={handleWalkInSubmit} className="space-y-5">
                    <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#20B8A5]/15 text-[#2DD4BF]">
                        <Ticket className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-white">
                          Issue Walk-in Queue Token
                        </h3>
                        <p className="text-xs text-slate-400">
                          For students arriving directly at the campus reception desk
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Department
                      </label>
                      <select
                        value={walkInForm.departmentId}
                        onChange={(e) => {
                          const nextDept = e.target.value as DepartmentId;
                          const firstDoc = doctors.find((d) => d.departmentId === nextDept);
                          setWalkInForm((p) => ({
                            ...p,
                            departmentId: nextDept,
                            doctorId: firstDoc?.id || '',
                          }));
                        }}
                        className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.shortCode})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Assign Doctor
                      </label>
                      <select
                        value={walkInForm.doctorId}
                        onChange={(e) =>
                          setWalkInForm((p) => ({ ...p, doctorId: e.target.value }))
                        }
                        className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
                      >
                        {doctors
                          .filter((d) => d.departmentId === walkInForm.departmentId)
                          .map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.status})
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Student Name
                        </label>
                        <input
                          type="text"
                          required
                          value={walkInForm.patientName}
                          onChange={(e) =>
                            setWalkInForm((p) => ({ ...p, patientName: e.target.value }))
                          }
                          placeholder="e.g. Kabir Sharma"
                          className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Student ID
                        </label>
                        <input
                          type="text"
                          required
                          value={walkInForm.studentId}
                          onChange={(e) =>
                            setWalkInForm((p) => ({ ...p, studentId: e.target.value }))
                          }
                          placeholder="STU-2025-0194"
                          className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#20B8A5]/20 hover:brightness-110 transition-all"
                    >
                      <PlusCircle className="h-4 w-4" />
                      Generate &amp; Add to Live Queue
                    </button>
                  </form>
                </SpotlightCard>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
