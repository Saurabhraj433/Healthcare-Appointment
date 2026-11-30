import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bell,
  CalendarCheck,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Pencil,
  Ticket,
  X,
  XCircle,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { DoctorAvatar } from '../ui/DoctorAvatar';
import { PulseWave, RadarDot, SpotlightCard } from '../ui/MotionPrimitives';
import { AppointmentStatusBadge, TurnStatusBadge } from '../ui/StatusBadge';

export const StudentOverview: React.FC = () => {
  const {
    profile,
    updateProfile,
    appointments,
    departments,
    doctors,
    queue,
    getQueueStats,
    setStudentTab,
    setTrackedToken,
    cancelAppointment,
  } = useClinic();

  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const activeAppointments = appointments.filter(
    (a) =>
      a.status === 'Upcoming' ||
      a.status === 'In Queue' ||
      a.status === 'In Consultation'
  );
  const completedVisits = appointments.filter((a) => a.status === 'Completed');
  const pendingFollowUps = appointments.filter(
    (a) => a.status === 'Completed' && Boolean(a.followUpDate)
  );

  const studentActiveQueueEntry =
    queue.find(
      (q) =>
        q.studentId === profile.studentId &&
        (q.status === 'Waiting' || q.status === 'Serving')
    ) || null;

  const activeQueueStats = studentActiveQueueEntry
    ? getQueueStats(
        studentActiveQueueEntry.departmentId,
        studentActiveQueueEntry.tokenNumber
      )
    : getQueueStats('general', 'GM-108');

  const nextAppointment = activeAppointments[0] || null;
  const nextApptDoctor = nextAppointment
    ? doctors.find((d) => d.id === nextAppointment.doctorId)
    : null;
  const nextApptDept = nextAppointment
    ? departments.find((d) => d.id === nextAppointment.departmentId)
    : null;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <SpotlightCard className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
            {todayFormatted}
          </p>
          {editingName ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (nameDraft.trim()) {
                  updateProfile({ name: nameDraft.trim() });
                }
                setEditingName(false);
              }}
              className="mt-1.5 flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                autoFocus
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="Enter your full name"
                aria-label="Edit your full name"
                className="rounded-xl border border-[#2DD4BF]/50 bg-[#070D18] px-3 py-1.5 font-display text-lg font-bold text-white focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[#20B8A5] px-3 py-1.5 text-xs font-bold text-[#051815] hover:bg-[#2DD4BF]"
              >
                <Check className="h-3.5 w-3.5" /> Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(profile.name);
                  setEditingName(false);
                }}
                className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:text-white"
                aria-label="Cancel name edit"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <div className="mt-1 flex items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Welcome back, {profile.name.trim().split(/\s+/)[0] || profile.name}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(profile.name);
                  setEditingName(true);
                }}
                title="Change your name"
                className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2 py-1 text-xs font-medium text-slate-300 hover:border-[#2DD4BF]/40 hover:text-[#2DD4BF] transition-colors"
              >
                <Pencil className="h-3 w-3" />
                <span className="hidden sm:inline">Edit name</span>
              </button>
            </div>
          )}
          <p className="mt-1 text-sm text-slate-400">
            Student ID:{' '}
            <span className="font-semibold tabular-nums text-slate-200">
              {profile.studentId}
            </span>{' '}
            · {profile.program}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setStudentTab('book')}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#20B8A5]/20 hover:brightness-110 transition-all"
        >
          <CalendarPlus className="h-4 w-4" />
          Quick Book Appointment
        </button>
      </SpotlightCard>

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SpotlightCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Upcoming Appointments
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2878C8]/20 text-[#60A5FA]">
              <CalendarCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold tabular-nums text-white">
            {activeAppointments.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {nextAppointment ? `Next: ${nextAppointment.timeSlot}` : 'No scheduled visits'}
          </p>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Completed Visits
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#20B8A5]/20 text-[#2DD4BF]">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold tabular-nums text-white">
            {completedVisits.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">This academic semester</p>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Token
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-[#2DD4BF]">
              <Ticket className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold tabular-nums text-white">
            {studentActiveQueueEntry?.tokenNumber ?? 'None'}
          </p>
          <p className="mt-1 text-xs font-medium text-[#2DD4BF]">
            {studentActiveQueueEntry
              ? `${activeQueueStats.department.name}`
              : 'Book today to get a token'}
          </p>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pending Follow-ups
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
              <Bell className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold tabular-nums text-white">
            {pendingFollowUps.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {pendingFollowUps[0]?.followUpDate
              ? `Next review: ${pendingFollowUps[0].followUpDate}`
              : 'All caught up'}
          </p>
        </SpotlightCard>
      </div>

      {/* Main Split: Live Queue Preview (Prominent) + Upcoming Appointment Card */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Prominent Live Queue Preview */}
        <div className="lg:col-span-7">
          <SpotlightCard
            hoverable={false}
            className="overflow-hidden border-[#2DD4BF]/25 shadow-[0_18px_50px_-14px_rgba(32,184,165,0.2)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#10203A]/90 px-6 py-4">
              <div className="flex items-center gap-3">
                <RadarDot color="teal" />
                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    Live Queue Preview · {activeQueueStats.department.name}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Simulated real-time status · {activeQueueStats.department.room}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <PulseWave className="hidden sm:block h-6 w-24" />
                <TurnStatusBadge
                  status={
                    studentActiveQueueEntry
                      ? activeQueueStats.turnStatus
                      : 'Not in Queue'
                  }
                />
              </div>
            </div>

            <div className="p-6">
              {studentActiveQueueEntry ? (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-xl border border-white/10 bg-[#070D18]/80 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Currently Serving
                      </p>
                      <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-white">
                        {activeQueueStats.currentlyServing?.tokenNumber ?? '—'}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#2DD4BF]/35 bg-[#20B8A5]/10 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2DD4BF]">
                        Your Token
                      </p>
                      <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-white">
                        {studentActiveQueueEntry.tokenNumber}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#070D18]/80 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Patients Ahead
                      </p>
                      <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-white">
                        {activeQueueStats.patientsAhead}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#070D18]/80 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Est. Wait Time
                      </p>
                      <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#2DD4BF]">
                        {activeQueueStats.estimatedWaitMins === 0
                          ? 'Now'
                          : `~${activeQueueStats.estimatedWaitMins}m`}
                      </p>
                    </div>
                  </div>

                  {/* Queue Progress Indicator */}
                  <div className="mt-5 rounded-xl border border-white/10 bg-[#070D18]/70 p-4">
                    <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-200">Queue Progress</span>
                      <span className="tabular-nums text-[#2DD4BF]">
                        {activeQueueStats.progressPercent}%
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="progress-shimmer relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#2878C8] to-[#2DD4BF] transition-all duration-500"
                        style={{ width: `${activeQueueStats.progressPercent}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Checked In</span>
                      <span>Almost Your Turn</span>
                      <span>In Consultation</span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                      <Activity className="h-3.5 w-3.5 text-[#2DD4BF]" />
                      Updates dynamically when staff calls the next token
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTrackedToken(studentActiveQueueEntry.tokenNumber);
                        setStudentTab('queue');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110 transition-all"
                    >
                      Open Live Queue Tracker <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-6 text-center">
                  <p className="text-sm font-semibold text-white">
                    You do not have an active token in today&apos;s queue.
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Book a same-day slot or open the Live Queue to inspect clinic wait times.
                  </p>
                  <div className="mt-4 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStudentTab('book')}
                      className="rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Book Appointment
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentTab('queue')}
                      className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white"
                    >
                      View Clinic Queue
                    </button>
                  </div>
                </div>
              )}
            </div>
          </SpotlightCard>
        </div>

        {/* Upcoming Appointment Card */}
        <div className="lg:col-span-5">
          <SpotlightCard className="flex h-full flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-white">
                  Upcoming Appointment
                </h2>
                {nextAppointment && (
                  <AppointmentStatusBadge status={nextAppointment.status} />
                )}
              </div>

              {nextAppointment && nextApptDoctor && nextApptDept ? (
                <div className="mt-5 space-y-4">
                  <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#070D18]/80 p-3.5">
                    <DoctorAvatar doctor={nextApptDoctor} size="md" />
                    <div>
                      <p className="font-display text-sm font-bold text-white">
                        {nextApptDoctor.name}
                      </p>
                      <p className="text-xs font-medium text-[#3B93F2]">
                        {nextApptDept.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {nextApptDoctor.room}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-white/10 bg-[#070D18]/60 p-3">
                      <p className="text-slate-400">Date &amp; Time</p>
                      <p className="mt-1 font-semibold tabular-nums text-white">
                        {nextAppointment.date}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 font-medium text-slate-300 tabular-nums">
                        <Clock className="h-3 w-3 text-[#2DD4BF]" />
                        {nextAppointment.timeSlot}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#070D18]/60 p-3">
                      <p className="text-slate-400">Digital Token</p>
                      <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#2DD4BF]">
                        {nextAppointment.tokenNumber}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {nextAppointment.id}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/8 bg-white/5 px-3.5 py-2.5 text-xs text-slate-300">
                    <span className="font-semibold text-white">Reason: </span>
                    {nextAppointment.reason}
                  </div>
                </div>
              ) : (
                <div className="mt-8 rounded-xl border border-dashed border-white/15 p-6 text-center">
                  <p className="text-sm font-semibold text-white">
                    No upcoming appointments
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Need to see a campus doctor? Book a time slot in seconds.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStudentTab('book')}
                    className="mt-4 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Book Now
                  </button>
                </div>
              )}
            </div>

            {nextAppointment && (
              <div className="mt-5 border-t border-white/10 pt-4">
                {confirmCancelId === nextAppointment.id ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-500/12 px-3 py-2 text-xs">
                    <span className="font-medium text-rose-200">
                      Cancel {nextAppointment.tokenNumber}?
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          cancelAppointment(nextAppointment.id);
                          setConfirmCancelId(null);
                        }}
                        className="rounded-lg bg-rose-600 px-2.5 py-1 font-semibold text-white hover:bg-rose-500"
                      >
                        Yes, Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(null)}
                        className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-semibold text-slate-300"
                      >
                        Keep
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStudentTab('appointments')}
                      className="text-xs font-semibold text-[#3B93F2] hover:text-[#2DD4BF] transition-colors"
                    >
                      View all ({activeAppointments.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmCancelId(nextAppointment.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition-colors"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel Appointment
                    </button>
                  </div>
                )}
              </div>
            )}
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
};
