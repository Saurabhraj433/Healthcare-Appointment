import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Clock,
  FastForward,
  MapPin,
  Search,
  Ticket,
  Users,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { DepartmentId } from '../../types/clinic';
import { Logo } from '../ui/Logo';
import { PulseWave, RadarDot, SpotlightCard } from '../ui/MotionPrimitives';
import { SimulatedDataBanner } from '../ui/SimulatedDataBanner';
import { TurnStatusBadge } from '../ui/StatusBadge';

interface LiveQueuePageProps {
  isPublic?: boolean;
}

export const LiveQueuePage: React.FC<LiveQueuePageProps> = ({ isPublic = false }) => {
  const {
    departments,
    doctors,
    queue,
    trackedToken,
    setTrackedToken,
    getQueueStats,
    getTokenDetails,
    callNextToken,
    setView,
    loginAsStaff,
    loginAsStudent,
  } = useClinic();

  const [tokenInput, setTokenInput] = useState(trackedToken);
  const [selectedDept, setSelectedDept] = useState<DepartmentId>('general');
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    const details = getTokenDetails(trackedToken);
    if (details.entry) {
      setSelectedDept(details.entry.departmentId);
      setTokenInput(details.entry.tokenNumber);
      setLookupError('');
    }
  }, [getTokenDetails, trackedToken]);

  const stats = getQueueStats(selectedDept, trackedToken);
  const deptDoctor =
    doctors.find((d) => d.id === stats.trackedEntry?.doctorId) ||
    doctors.find((d) => d.id === stats.currentlyServing?.doctorId) ||
    doctors.find((d) => d.departmentId === selectedDept);

  const myTokensInQueue = queue.filter(
    (q) => q.status === 'Waiting' || q.status === 'Serving'
  );

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = tokenInput.trim().toUpperCase();
    if (!cleaned) return;
    const found = getTokenDetails(cleaned);
    if (!found.entry) {
      setLookupError(
        `Token "${cleaned}" was not found in today's active simulated queue. Try GM-108, GM-106, or DN-203.`
      );
      return;
    }
    setLookupError('');
    setTrackedToken(found.entry.tokenNumber);
    setSelectedDept(found.entry.departmentId);
  };

  const content = (
    <div className="space-y-6">
      <SimulatedDataBanner onOpenStaff={() => loginAsStaff('console')} />

      {/* Header + Token Lookup */}
      <SpotlightCard
        hoverable={false}
        className="flex flex-col justify-between gap-4 p-6 lg:flex-row lg:items-center"
      >
        <div>
          <div className="flex items-center gap-2.5">
            <RadarDot color="teal" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
              Real-Time Queue Telemetry
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            Live Campus Clinic Queue
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitor currently serving tokens, remaining patients ahead, and dynamic wait times.
          </p>
        </div>

        <form onSubmit={handleLookup} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Track token (e.g. GM-108)"
              aria-label="Track token number"
              className="w-full rounded-xl border border-white/12 bg-[#070D18] py-2.5 pl-9 pr-3 text-sm font-semibold text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:outline-none sm:w-56"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#20B8A5]/15 hover:brightness-110 transition-all"
          >
            Track Token
          </button>
        </form>
      </SpotlightCard>

      {lookupError && (
        <div className="animate-fade-up rounded-xl border border-amber-400/35 bg-amber-500/12 px-4 py-3 text-xs font-medium text-amber-200">
          {lookupError}
        </div>
      )}

      {/* Department Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {departments.map((dept) => {
          const deptStats = getQueueStats(dept.id);
          const active = selectedDept === dept.id;
          return (
            <button
              key={dept.id}
              type="button"
              onClick={() => {
                setSelectedDept(dept.id);
                const firstActive =
                  deptStats.waitingList.find((w) => w.tokenNumber === trackedToken) ||
                  deptStats.waitingList[0] ||
                  deptStats.currentlyServing;
                if (firstActive && stats.trackedEntry?.departmentId !== dept.id) {
                  setTrackedToken(firstActive.tokenNumber);
                }
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                active
                  ? 'border-[#2DD4BF]/50 bg-gradient-to-r from-[#2878C8]/25 to-[#20B8A5]/25 text-white shadow-sm'
                  : 'border-white/10 bg-[#0E1A2D] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              <span>{dept.name}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                  active ? 'bg-[#20B8A5] text-[#051815] font-bold' : 'bg-white/8 text-slate-300'
                }`}
              >
                {deptStats.currentlyServing?.tokenNumber ?? 'Open'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Turn Status Alert Banner */}
      {stats.trackedEntry && stats.turnStatus === 'Your Turn' && (
        <div className="animate-fade-up flex flex-col justify-between gap-3 rounded-2xl border border-[#2DD4BF] bg-gradient-to-r from-[#20B8A5] to-[#179A89] p-5 text-[#041815] shadow-[0_16px_45px_rgba(32,184,165,0.35)] sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/15">
              <BellRing className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold">
                It&apos;s Your Turn! Token {stats.trackedEntry.tokenNumber}
              </h2>
              <p className="text-sm font-medium opacity-90">
                Please proceed immediately to{' '}
                <strong>{stats.trackedEntry.room}</strong> ({deptDoctor?.name}).
              </p>
            </div>
          </div>
          <span className="rounded-xl bg-[#070D18] px-4 py-2 text-center font-display text-sm font-bold text-[#2DD4BF]">
            Proceed to {stats.trackedEntry.room}
          </span>
        </div>
      )}

      {stats.trackedEntry && stats.turnStatus === 'Almost Your Turn' && (
        <div className="animate-fade-up flex items-center gap-3.5 rounded-2xl border border-amber-400/40 bg-amber-500/12 p-4 text-amber-200">
          <BellRing className="h-5 w-5 shrink-0 text-amber-300" />
          <p className="text-sm font-medium">
            <strong className="text-white">Almost Your Turn:</strong> Only{' '}
            <span className="tabular-nums font-bold text-amber-300">
              {stats.patientsAhead}
            </span>{' '}
            patient{stats.patientsAhead === 1 ? '' : 's'} ahead of{' '}
            <strong className="text-white">{stats.trackedEntry.tokenNumber}</strong>.
            Please arrive near <strong className="text-white">{stats.trackedEntry.room}</strong>{' '}
            within 5 minutes.
          </p>
        </div>
      )}

      {/* Main Live Queue Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <SpotlightCard
            hoverable={false}
            className="overflow-hidden border-[#2DD4BF]/25 shadow-[0_24px_60px_-16px_rgba(32,184,165,0.22)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#10203A] px-6 py-4">
              <div className="flex items-center gap-3">
                <RadarDot color="teal" />
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    {stats.department.name} · {stats.department.floor}
                  </p>
                  <p className="font-display text-base font-bold text-white">
                    {deptDoctor
                      ? `${deptDoctor.name} (${deptDoctor.room})`
                      : stats.department.room}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <PulseWave className="hidden sm:block h-6 w-28" />
                <TurnStatusBadge status={stats.turnStatus} />
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Your Token Number */}
                <div className="rounded-2xl border-2 border-[#2DD4BF]/40 bg-[#20B8A5]/10 p-6 text-center shadow-[inset_0_0_32px_rgba(32,184,165,0.08)] sm:text-left">
                  <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2DD4BF] sm:justify-start">
                    <Ticket className="h-4 w-4" />
                    Your Digital Token
                  </div>
                  <p
                    key={stats.trackedEntry?.tokenNumber ?? trackedToken}
                    className="animate-token-pop mt-2 font-display text-5xl font-extrabold tracking-tight tabular-nums text-white sm:text-6xl"
                  >
                    {stats.trackedEntry?.tokenNumber ?? trackedToken}
                  </p>
                  <p className="mt-2 text-xs font-medium text-slate-300">
                    {stats.trackedEntry
                      ? `Patient: ${stats.trackedEntry.patientName} · Joined ${stats.trackedEntry.joinedAt}`
                      : 'Select an active token below to track'}
                  </p>
                </div>

                {/* Currently Serving Token */}
                <div className="rounded-2xl border border-white/12 bg-[#070D18]/85 p-6 text-center sm:text-left">
                  <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#60A5FA] sm:justify-start">
                    <RadarDot color="blue" />
                    Currently Serving
                  </div>
                  <p
                    key={stats.currentlyServing?.tokenNumber ?? 'none'}
                    className="animate-token-pop mt-2 font-display text-5xl font-extrabold tracking-tight tabular-nums text-white sm:text-6xl"
                  >
                    {stats.currentlyServing?.tokenNumber ?? '—'}
                  </p>
                  <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400 sm:justify-start">
                    <MapPin className="h-3.5 w-3.5 text-[#2DD4BF]" />
                    {stats.currentlyServing
                      ? `${stats.currentlyServing.room} · Serving since ${stats.currentlyServing.servedAt}`
                      : 'Counter ready for next call'}
                  </p>
                </div>
              </div>

              {/* 3 Key Metrics */}
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#070D18]/75 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                    <span>PATIENTS AHEAD</span>
                    <Users className="h-4 w-4 text-[#3B93F2]" />
                  </div>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums text-white">
                    {stats.patientsAhead}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {stats.patientsAhead === 0
                      ? stats.turnStatus === 'Your Turn'
                        ? 'You are being served'
                        : 'You are next in line'
                      : 'Waiting ahead of your token'}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#070D18]/75 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                    <span>EST. WAITING TIME</span>
                    <Clock className="h-4 w-4 text-[#2DD4BF]" />
                  </div>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#2DD4BF]">
                    {stats.estimatedWaitMins === 0
                      ? '0 min'
                      : `~${stats.estimatedWaitMins} mins`}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Based on {stats.department.avgConsultationMins} min avg consult
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#070D18]/75 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                    <span>TOTAL IN QUEUE</span>
                    <Activity className="h-4 w-4 text-[#60A5FA]" />
                  </div>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums text-white">
                    {stats.waitingList.length}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">Active waiting tokens</p>
                </div>
              </div>

              {/* Shimmer Queue Progress Bar */}
              <div className="mt-6 rounded-2xl border border-white/10 bg-[#070D18]/80 p-5">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Queue Progress Indicator
                  </span>
                  <span className="font-display text-sm font-bold tabular-nums text-[#2DD4BF]">
                    {stats.progressPercent}%
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="progress-shimmer relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#2878C8] via-[#20B8A5] to-[#2DD4BF] transition-all duration-500"
                    style={{ width: `${stats.progressPercent}%` }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-3 text-[11px] font-medium text-slate-400">
                  <span>1. Token Issued</span>
                  <span className="text-center">2. Almost Your Turn</span>
                  <span className="text-right">3. Consultation</span>
                </div>
              </div>

              {/* Manual Simulation Control */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <p className="text-xs text-slate-400">
                  Want to test live progression? Advance the simulated turn or open Staff Console.
                </p>
                <button
                  type="button"
                  onClick={() => callNextToken(selectedDept)}
                  disabled={stats.waitingList.length === 0 && !stats.currentlyServing}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2DD4BF]/35 bg-[#20B8A5]/15 px-3.5 py-2 text-xs font-semibold text-[#2DD4BF] hover:bg-[#20B8A5]/25 disabled:opacity-40 transition-colors"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  Simulate Next Turn ({stats.department.shortCode})
                </button>
              </div>
            </div>
          </SpotlightCard>

          {/* Waiting Line Preview */}
          <SpotlightCard className="p-6">
            <h3 className="font-display text-base font-bold text-white">
              Upcoming Tokens in {stats.department.name}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Live waiting order for {stats.department.room}
            </p>

            {stats.waitingList.length === 0 ? (
              <p className="mt-4 rounded-xl border border-white/10 bg-[#070D18]/70 p-4 text-center text-xs text-slate-400">
                No students currently waiting in this queue.
              </p>
            ) : (
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {stats.waitingList.map((item, idx) => {
                  const isMine =
                    item.tokenNumber.toLowerCase() === trackedToken.toLowerCase();
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTrackedToken(item.tokenNumber)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                        isMine
                          ? 'border-[#2DD4BF] bg-[#20B8A5]/15 ring-1 ring-[#2DD4BF]/30'
                          : 'border-white/10 bg-[#070D18]/70 hover:border-white/25 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-xs font-bold tabular-nums text-slate-300">
                          #{idx + 1}
                        </span>
                        <div>
                          <p className="font-display text-sm font-bold tabular-nums text-white">
                            {item.tokenNumber}
                            {isMine && (
                              <span className="ml-2 rounded-full bg-[#20B8A5] px-2 py-0.5 text-[10px] font-bold text-[#051815]">
                                Tracking
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Joined {item.joinedAt}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold tabular-nums text-slate-300">
                        ~{(idx + 1) * stats.department.avgConsultationMins}m
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </SpotlightCard>
        </div>

        {/* Right: Recently Served Tokens + Active Tokens Switcher */}
        <div className="space-y-6 lg:col-span-4">
          <SpotlightCard className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">
                Recently Served Tokens
              </h3>
              <CheckCircle2 className="h-4 w-4 text-[#2DD4BF]" />
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Completed consultations in {stats.department.name}
            </p>

            <div className="mt-4 space-y-2.5">
              {stats.recentlyServed.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-[#070D18]/70 p-4 text-center text-xs text-slate-400">
                  No tokens completed yet in this session.
                </p>
              ) : (
                stats.recentlyServed.map((served) => (
                  <div
                    key={served.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070D18]/75 px-3.5 py-2.5"
                  >
                    <div>
                      <p className="font-display text-sm font-bold tabular-nums text-white">
                        {served.tokenNumber}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {served.room} · {served.completedAt || served.servedAt}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        served.status === 'Skipped'
                          ? 'border-amber-400/30 bg-amber-500/15 text-amber-300'
                          : 'border-[#2DD4BF]/30 bg-[#20B8A5]/15 text-[#2DD4BF]'
                      }`}
                    >
                      {served.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6">
            <h3 className="font-display text-sm font-bold text-white">
              Active Tokens Across Campus
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Click any token to inspect its live progress
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {myTokensInQueue.slice(0, 10).map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setTrackedToken(entry.tokenNumber);
                    setSelectedDept(entry.departmentId);
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums transition-all ${
                    trackedToken.toLowerCase() === entry.tokenNumber.toLowerCase()
                      ? 'border-[#2DD4BF] bg-[#20B8A5] text-[#051815]'
                      : 'border-white/12 bg-[#070D18] text-slate-300 hover:border-[#2DD4BF]/40 hover:text-white'
                  }`}
                >
                  {entry.tokenNumber}
                </button>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );

  if (!isPublic) return content;

  return (
    <div className="min-h-screen bg-[#070D18] bg-clinical-grid text-slate-100">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070D18]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Logo onClick={() => setView('landing')} />
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setView('landing')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </button>
            <button
              type="button"
              onClick={() => loginAsStudent('book')}
              className="rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110"
            >
              Student Portal
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="animate-fade-up">{content}</div>
      </main>
    </div>
  );
};
