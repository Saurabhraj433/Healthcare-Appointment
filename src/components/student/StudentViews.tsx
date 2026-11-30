import React, { useState } from 'react';
import {
  Activity,
  Bell,
  Calendar,
  Check,
  CheckCheck,
  Clock,
  FileText,
  Pill,
  Search,
  Ticket,
  User,
  XCircle,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { AppointmentStatus } from '../../types/clinic';
import { DoctorAvatar } from '../ui/DoctorAvatar';
import { SpotlightCard } from '../ui/MotionPrimitives';
import { AppointmentStatusBadge } from '../ui/StatusBadge';

export const MyAppointmentsView: React.FC = () => {
  const {
    appointments,
    departments,
    doctors,
    cancelAppointment,
    setStudentTab,
    setTrackedToken,
  } = useClinic();

  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');
  const [search, setSearch] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filtered = appointments.filter((a) => {
    const matchesSearch =
      a.tokenNumber.toLowerCase().includes(search.toLowerCase()) ||
      a.id.toLowerCase().includes(search.toLowerCase()) ||
      a.reason.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;

    if (filter === 'active') {
      return (
        a.status === 'Upcoming' ||
        a.status === 'In Queue' ||
        a.status === 'In Consultation'
      );
    }
    if (filter === 'completed') return a.status === 'Completed';
    if (filter === 'cancelled') return a.status === 'Cancelled' || a.status === 'Skipped';
    return true;
  });

  const canCancel = (status: AppointmentStatus) =>
    status === 'Upcoming' || status === 'In Queue';

  return (
    <div className="space-y-6">
      <SpotlightCard className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            My Appointments
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage scheduled campus consultations, active digital tokens, and cancellations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setStudentTab('book')}
          className="shrink-0 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#20B8A5]/15 hover:brightness-110 transition-all"
        >
          + Book New Appointment
        </button>
      </SpotlightCard>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['all', 'All'],
              ['active', 'Active & Upcoming'],
              ['completed', 'Completed'],
              ['cancelled', 'Cancelled'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                filter === key
                  ? 'bg-gradient-to-r from-[#2878C8] to-[#20B8A5] text-white'
                  : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search token or ID..."
            className="w-full rounded-xl border border-white/12 bg-[#0E1A2D] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <SpotlightCard className="p-10 text-center">
            <p className="text-sm font-semibold text-white">
              No matching appointments found
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Try clearing your filter or book a new appointment.
            </p>
          </SpotlightCard>
        ) : (
          filtered.map((apt) => {
            const doc = doctors.find((d) => d.id === apt.doctorId);
            const dept = departments.find((d) => d.id === apt.departmentId);
            return (
              <SpotlightCard
                key={apt.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  {doc && <DoctorAvatar doctor={doc} size="md" />}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-[#070D18] px-2.5 py-0.5 font-display text-xs font-bold tabular-nums text-[#2DD4BF]">
                        <Ticket className="h-3 w-3" />
                        {apt.tokenNumber}
                      </span>
                      <AppointmentStatusBadge status={apt.status} />
                      <span className="text-xs text-slate-500 tabular-nums">
                        {apt.id}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-base font-bold text-white">
                      {doc?.name} ·{' '}
                      <span className="font-semibold text-[#3B93F2]">{dept?.name}</span>
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400">{apt.reason}</p>

                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-400 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                        {apt.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        {apt.timeSlot}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {(apt.status === 'In Queue' || apt.status === 'In Consultation') && (
                    <button
                      type="button"
                      onClick={() => {
                        setTrackedToken(apt.tokenNumber);
                        setStudentTab('queue');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110 transition-all"
                    >
                      <Activity className="h-3.5 w-3.5" />
                      Track Live
                    </button>
                  )}

                  {canCancel(apt.status) &&
                    (confirmId === apt.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            cancelAppointment(apt.id);
                            setConfirmId(null);
                          }}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Confirm Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmId(null)}
                          className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-slate-300"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmId(apt.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition-colors"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    ))}
                </div>
              </SpotlightCard>
            );
          })
        )}
      </div>
    </div>
  );
};

export const VisitHistoryView: React.FC = () => {
  const { appointments, doctors, departments, setStudentTab } = useClinic();
  const completed = appointments.filter((a) => a.status === 'Completed');

  return (
    <div className="space-y-6">
      <SpotlightCard className="p-6">
        <h1 className="font-display text-2xl font-bold text-white">
          Visit History &amp; Follow-Ups
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Review past consultation summaries, prescriptions, and recommended follow-up dates.
        </p>
      </SpotlightCard>

      <div className="space-y-4">
        {completed.map((visit) => {
          const doc = doctors.find((d) => d.id === visit.doctorId);
          const dept = departments.find((d) => d.id === visit.departmentId);
          return (
            <SpotlightCard key={visit.id} className="p-6">
              <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  {doc && <DoctorAvatar doctor={doc} size="md" showStatusDot={false} />}
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      {dept?.name} · {doc?.name}
                    </h3>
                    <p className="text-xs text-slate-400 tabular-nums">
                      {visit.date} at {visit.timeSlot} · Token {visit.tokenNumber} ({visit.id})
                    </p>
                  </div>
                </div>
                {visit.followUpDate && (
                  <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
                    <Bell className="h-3.5 w-3.5" />
                    Follow-up due: {visit.followUpDate}
                  </span>
                )}
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#070D18]/75 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <FileText className="h-3.5 w-3.5 text-[#3B93F2]" /> Diagnosis
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-white">
                    {visit.diagnosis || 'General clinical consultation completed'}
                  </p>
                  {visit.notes && (
                    <p className="mt-1 text-xs text-slate-400">{visit.notes}</p>
                  )}
                </div>

                <div className="rounded-xl border border-white/10 bg-[#070D18]/75 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <Pill className="h-3.5 w-3.5 text-[#2DD4BF]" /> Prescription / Care Plan
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-white">
                    {visit.prescription || 'Rest & hydration advised'}
                  </p>
                </div>
              </div>

              {visit.followUpDate && (
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStudentTab('book')}
                    className="rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-4 py-2 text-xs font-semibold text-white hover:brightness-110 transition-all"
                  >
                    Book Follow-Up Slot
                  </button>
                </div>
              )}
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
};

export const NotificationsView: React.FC = () => {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setTrackedToken,
    setStudentTab,
  } = useClinic();

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <SpotlightCard className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Notifications &amp; Turn Alerts
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <CheckCheck className="h-4 w-4 text-[#2DD4BF]" />
            Mark All Read
          </button>
        )}
      </SpotlightCard>

      <div className="space-y-3">
        {notifications.map((n) => (
          <SpotlightCard
            key={n.id}
            className={`flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center ${
              !n.read ? 'border-[#2DD4BF]/35' : 'opacity-75'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  n.type === 'turn'
                    ? 'bg-[#20B8A5]/20 text-[#2DD4BF]'
                    : n.type === 'reminder'
                    ? 'bg-amber-500/15 text-amber-300'
                    : 'bg-[#2878C8]/20 text-[#60A5FA]'
                }`}
              >
                <Bell className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">{n.title}</h3>
                  {!n.read && <span className="h-2 w-2 rounded-full bg-[#2DD4BF]" />}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {n.message}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-500">{n.timestamp}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {n.relatedToken && (
                <button
                  type="button"
                  onClick={() => {
                    setTrackedToken(n.relatedToken!);
                    setStudentTab('queue');
                  }}
                  className="rounded-lg border border-[#2DD4BF]/30 bg-[#20B8A5]/15 px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] hover:bg-[#20B8A5]/25"
                >
                  Track {n.relatedToken}
                </button>
              )}
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="rounded-lg border border-white/12 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/5"
                >
                  Mark read
                </button>
              )}
            </div>
          </SpotlightCard>
        ))}
      </div>
    </div>
  );
};

export const ProfileView: React.FC = () => {
  const { profile, updateProfile } = useClinic();
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);

  const initials = (form.name || profile.name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    updateProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SpotlightCard className="flex items-center gap-4 p-6">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2878C8] to-[#20B8A5] font-display text-xl font-bold text-white shadow-lg shadow-[#20B8A5]/20">
          {initials || 'ST'}
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            {profile.name}
          </h1>
          <p className="text-sm text-slate-400">
            {profile.studentId} · {profile.program} ({profile.year})
          </p>
        </div>
      </SpotlightCard>

      <SpotlightCard hoverable={false} className="p-6">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-[#2DD4BF]" />
              <h2 className="font-display text-base font-bold text-white">
                Campus &amp; Medical Details
              </h2>
            </div>
            {saved && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#2DD4BF]/35 bg-[#20B8A5]/15 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
                <Check className="h-3.5 w-3.5" /> Profile Saved
              </span>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Student ID
              </label>
              <input
                type="text"
                required
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Campus Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Academic Program
              </label>
              <input
                type="text"
                value={form.program}
                onChange={(e) => setForm({ ...form, program: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Phone Number
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Hostel / Residence
              </label>
              <input
                type="text"
                value={form.hostel}
                onChange={(e) => setForm({ ...form, hostel: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Blood Group
              </label>
              <input
                type="text"
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Known Allergies
              </label>
              <input
                type="text"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Emergency Contact
              </label>
              <input
                type="text"
                value={form.emergencyContact}
                onChange={(e) =>
                  setForm({ ...form, emergencyContact: e.target.value })
                }
                className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
          </div>

          <div className="border-t border-white/10 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Notification Preferences
            </h3>
            <div className="mt-3 space-y-2.5 text-sm">
              {[
                ['notifyTurnAlert', 'Instant "Almost Your Turn" Queue Alert'],
                ['notifySms', 'SMS Reminders for Appointments'],
                ['notifyEmail', 'Email Visit Summaries & Follow-Up Notices'],
              ].map(([field, label]) => (
                <label
                  key={field}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#070D18]/75 px-4 py-2.5"
                >
                  <span className="font-medium text-slate-200">{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(form[field as keyof typeof form])}
                    onChange={(e) =>
                      setForm({ ...form, [field]: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#2DD4BF]"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#20B8A5]/15 hover:brightness-110 transition-all"
            >
              Save Changes
            </button>
          </div>
        </form>
      </SpotlightCard>
    </div>
  );
};
