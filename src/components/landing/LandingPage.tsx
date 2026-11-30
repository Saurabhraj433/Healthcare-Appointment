import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BellRing,
  Bone,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  HeartPulse,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { DepartmentId, StudentTab } from '../../types/clinic';
import { DoctorAvatar } from '../ui/DoctorAvatar';
import { Logo } from '../ui/Logo';
import {
  PulseWave,
  RadarDot,
  Reveal,
  SpotlightCard,
} from '../ui/MotionPrimitives';
import { DoctorStatusBadge, TurnStatusBadge } from '../ui/StatusBadge';

interface LandingPageProps {
  onOpenAuth: (opts?: {
    mode?: 'login' | 'register';
    portal?: 'student' | 'staff';
    redirectStudentTab?: StudentTab;
  }) => void;
}

const DEPT_ICONS: Record<DepartmentId, React.ReactNode> = {
  general: <Stethoscope className="h-5 w-5" />,
  dental: <Sparkles className="h-5 w-5" />,
  dermatology: <HeartPulse className="h-5 w-5" />,
  orthopaedics: <Bone className="h-5 w-5" />,
  eyecare: <Eye className="h-5 w-5" />,
};

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth }) => {
  const {
    departments,
    doctors,
    getQueueStats,
    setView,
    setTrackedToken,
    trackedToken,
    loginAsStudent,
    loginAsStaff,
  } = useClinic();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<DepartmentId | 'all'>('all');
  const [tokenLookup, setTokenLookup] = useState(trackedToken || 'GM-108');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  const gmStats = getQueueStats('general', 'GM-108');
  const availableDoctorsCount = doctors.filter((d) => d.status !== 'On Break').length;
  const totalWaiting = departments.reduce(
    (sum, d) => sum + getQueueStats(d.id).waitingList.length,
    0
  );

  const filteredDoctors =
    selectedDeptFilter === 'all'
      ? doctors
      : doctors.filter((d) => d.departmentId === selectedDeptFilter);

  const handleTrackTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tokenLookup.trim()) {
      setTrackedToken(tokenLookup.trim().toUpperCase());
    }
    setView('public-queue');
  };

  const handleBookNow = () => {
    loginAsStudent('book');
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim()) return;
    setContactSubmitted(true);
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div id="home" className="min-h-screen bg-[#070D18] text-slate-100">
      {/* Sticky Glass Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070D18]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Logo
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            {[
              ['#home', 'Home'],
              ['#doctors', 'Doctors'],
              ['#departments', 'Departments'],
              ['#how-it-works', 'How It Works'],
              ['#contact', 'Contact'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="text-sm font-medium text-slate-300 hover:text-[#2DD4BF] transition-colors"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={() => onOpenAuth({ mode: 'login', portal: 'staff' })}
              className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-400 hover:bg-white/8 hover:text-white transition-colors"
            >
              Staff Portal
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth({ mode: 'login', portal: 'student' })}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth({ mode: 'register', portal: 'student' })}
              className="rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-[#20B8A5]/20 hover:brightness-110 transition-all"
            >
              Get Started
            </button>
          </div>

          <button
            type="button"
            className="rounded-lg p-2 text-slate-200 hover:bg-white/10 md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#0B1424] px-4 py-4 md:hidden">
            <div className="flex flex-col space-y-3 text-sm font-medium text-slate-300">
              <a href="#home" onClick={() => setMobileMenuOpen(false)}>
                Home
              </a>
              <a href="#doctors" onClick={() => setMobileMenuOpen(false)}>
                Doctors
              </a>
              <a href="#departments" onClick={() => setMobileMenuOpen(false)}>
                Departments
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>
                How It Works
              </a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)}>
                Contact
              </a>
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth({ mode: 'login', portal: 'student' });
                  }}
                  className="rounded-xl border border-white/15 py-2 text-center font-semibold text-white"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth({ mode: 'register', portal: 'student' });
                  }}
                  className="rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] py-2 text-center font-semibold text-white"
                >
                  Get Started
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  loginAsStaff('console');
                }}
                className="rounded-xl border border-white/10 bg-white/5 py-2 text-center text-xs font-semibold text-[#2DD4BF]"
              >
                Open Clinic Staff Console
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section with Atmospheric Aurora & Clinical Dot-Grid */}
      <section className="relative overflow-hidden border-b border-white/10 bg-clinical-grid">
        {/* Drifting Ambient Aurora Glows */}
        <div
          className="animate-aurora pointer-events-none absolute -top-36 left-1/4 h-[460px] w-[520px] rounded-full blur-[120px]"
          style={{
            background:
              'radial-gradient(circle, rgba(40, 120, 200, 0.24) 0%, rgba(32, 184, 165, 0.14) 45%, transparent 75%)',
          }}
        />
        <div
          className="animate-aurora pointer-events-none absolute -bottom-24 right-1/6 h-[380px] w-[420px] rounded-full blur-[110px]"
          style={{
            animationDelay: '-5s',
            background:
              'radial-gradient(circle, rgba(45, 212, 191, 0.18) 0%, rgba(22, 58, 95, 0.25) 60%, transparent 80%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="animate-fade-up lg:col-span-6">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#2DD4BF]/30 bg-[#20B8A5]/10 px-3.5 py-1.5 text-xs font-semibold text-[#2DD4BF]">
                <RadarDot color="teal" />
                Campus Health Centre · Live Digital Queue
              </div>

              <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
                Skip the Waiting.{' '}
                <span className="bg-gradient-to-r from-[#60A5FA] via-[#2DD4BF] to-[#38BDF8] bg-clip-text text-transparent">
                  Focus on Your Health.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Book campus clinic appointments online in seconds, generate an instant digital token, and monitor live waiting room progress from your dorm or library.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={handleBookNow}
                  className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#20B8A5]/25 hover:brightness-110 transition-all"
                >
                  Book an Appointment
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('public-queue')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:border-[#2DD4BF]/40 hover:bg-white/10 transition-all"
                >
                  <Activity className="h-4 w-4 text-[#2DD4BF]" />
                  Track Your Token
                </button>
              </div>

              {/* Quick Token Lookup Bar */}
              <form
                onSubmit={handleTrackTokenSubmit}
                className="mt-7 flex max-w-md items-center gap-2 rounded-2xl border border-white/12 bg-[#0E1A2D]/90 p-1.5 shadow-inner backdrop-blur-md focus-within:border-[#2DD4BF]/50 transition-colors"
              >
                <div className="flex flex-1 items-center gap-2.5 pl-3">
                  <Ticket className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
                  <input
                    type="text"
                    value={tokenLookup}
                    onChange={(e) => setTokenLookup(e.target.value)}
                    placeholder="Enter token (e.g. GM-108)"
                    aria-label="Token number lookup"
                    className="w-full bg-transparent text-sm font-medium text-white placeholder:text-slate-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-[#163A5F] px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/10 hover:bg-[#1F4E7E] transition-colors"
                >
                  Check Status
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#2DD4BF]" /> Zero lobby crowding
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#2DD4BF]" /> Real-time wait estimates
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#2DD4BF]" /> Simulated live demo ready
                </span>
              </div>
            </div>

            {/* Right Interactive SaaS Dashboard Preview */}
            <div className="animate-fade-up lg:col-span-6" style={{ animationDelay: '120ms' }}>
              <div className="animate-float-gentle relative rounded-2xl border border-white/15 bg-[#0E1A2D]/85 p-3 shadow-[0_24px_70px_-16px_rgba(32,184,165,0.22)] backdrop-blur-xl">
                <SpotlightCard hoverable={false} className="p-5">
                  {/* Mock App Top Bar with EKG Heartbeat */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2878C8] to-[#20B8A5] text-white shadow-sm">
                        <Activity className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          General Medicine · Suite 101
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Dr. Ananya Sharma · Simulated Live Feed
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <PulseWave className="hidden sm:block h-6 w-28" />
                      <TurnStatusBadge status={gmStats.turnStatus} />
                    </div>
                  </div>

                  {/* Token Spotlight Row */}
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-[#070D18]/80 p-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Now Serving
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold tabular-nums text-white">
                        {gmStats.currentlyServing?.tokenNumber ?? '—'}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#2DD4BF]">
                        In Consultation
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#2DD4BF]/35 bg-[#20B8A5]/10 p-3.5 shadow-[inset_0_0_24px_rgba(32,184,165,0.08)]">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2DD4BF]">
                        Your Token
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold tabular-nums text-white">
                        GM-108
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-300">
                        {gmStats.patientsAhead} ahead
                      </p>
                    </div>

                    <div className="col-span-2 rounded-xl border border-white/10 bg-[#070D18]/80 p-3.5 sm:col-span-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Est. Wait
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold tabular-nums text-white">
                        ~{gmStats.estimatedWaitMins}m
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                        6 min avg / patient
                      </p>
                    </div>
                  </div>

                  {/* Shimmer Progress Meter */}
                  <div className="mt-4 rounded-xl border border-white/10 bg-[#070D18]/70 p-3.5">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200">
                        Queue Progression
                      </span>
                      <span className="font-semibold tabular-nums text-[#2DD4BF]">
                        {gmStats.progressPercent}% complete
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="progress-shimmer relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#2878C8] to-[#2DD4BF] transition-all duration-500"
                        style={{ width: `${gmStats.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Mini Upcoming Queue Preview */}
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-slate-400">
                      <span>ACTIVE DOCTORS ON DUTY</span>
                      <span className="text-[#2DD4BF]">{availableDoctorsCount} AVAILABLE</span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {doctors.slice(0, 2).map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070D18]/70 px-3 py-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <DoctorAvatar doctor={doc} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-white">
                                {doc.name}
                              </p>
                              <p className="truncate text-[11px] text-slate-400">
                                {doc.room} · Next {doc.nextSlot}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </SpotlightCard>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Bar */}
      <section className="border-b border-white/10 bg-[#0B1424]/70">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              {
                label: 'Campus Doctors',
                value: `${doctors.length}`,
                sub: `${availableDoctorsCount} active right now`,
                icon: <Stethoscope className="h-4 w-4 text-[#3B93F2]" />,
              },
              {
                label: 'Departments',
                value: `${departments.length}`,
                sub: 'General, Dental, Derm, Ortho, Eye',
                icon: <Building2Icon />,
              },
              {
                label: 'Monthly Appointments',
                value: '1,420+',
                sub: `${totalWaiting} students currently in queues`,
                icon: <CalendarCheck className="h-4 w-4 text-[#2DD4BF]" />,
              },
              {
                label: 'Avg. Waiting Time',
                value: '~14 min',
                sub: '62% faster than walk-in lines',
                subAccent: true,
                icon: <Clock className="h-4 w-4 text-[#3B93F2]" />,
              },
            ].map((stat, idx) => (
              <Reveal key={stat.label} delayMs={idx * 70}>
                <SpotlightCard className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {stat.label}
                    </span>
                    {stat.icon}
                  </div>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums text-white">
                    {stat.value}
                  </p>
                  <p
                    className={`mt-1 text-xs ${
                      stat.subAccent ? 'font-medium text-[#2DD4BF]' : 'text-slate-400'
                    }`}
                  >
                    {stat.sub}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
              Simple 4-Step Flow
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
              How Clinic Queue Works
            </h2>
            <p className="mt-3 text-slate-400">
              Designed around busy class schedules so you spend minutes—not hours—at the health centre.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Choose Department & Doctor',
              desc: 'Pick from 5 campus units and check live doctor availability before leaving your hostel.',
              icon: <Stethoscope className="h-5 w-5 text-[#3B93F2]" />,
            },
            {
              step: '02',
              title: 'Book Time Slot & Get Token',
              desc: 'Confirm your appointment slot and immediately receive a digital token like GM-108.',
              icon: <Ticket className="h-5 w-5 text-[#2DD4BF]" />,
            },
            {
              step: '03',
              title: 'Track Live Queue Progress',
              desc: 'See currently serving tokens, patients ahead of you, and dynamic wait-time updates.',
              icon: <Activity className="h-5 w-5 text-[#3B93F2]" />,
            },
            {
              step: '04',
              title: 'Walk In When Called',
              desc: 'Receive an "Almost Your Turn" alert and walk straight into the consultation suite.',
              icon: <BellRing className="h-5 w-5 text-[#2DD4BF]" />,
            },
          ].map((item, idx) => (
            <Reveal key={item.step} delayMs={idx * 80}>
              <SpotlightCard className="h-full p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/5">
                    {item.icon}
                  </span>
                  <span className="font-display text-xs font-bold tracking-wider text-slate-500">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Available Doctors */}
      <section id="doctors" className="border-y border-white/10 bg-[#0B1424]/75 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
                On-Campus Specialists
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                Available Doctors
              </h2>
              <p className="mt-2 max-w-2xl text-slate-400">
                Real-time consultation availability synced with the clinic staff console.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedDeptFilter('all')}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  selectedDeptFilter === 'all'
                    ? 'bg-gradient-to-r from-[#2878C8] to-[#20B8A5] text-white shadow-sm'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'
                }`}
              >
                All ({doctors.length})
              </button>
              {departments.map((dept) => (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setSelectedDeptFilter(dept.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    selectedDeptFilter === dept.id
                      ? 'bg-gradient-to-r from-[#2878C8] to-[#20B8A5] text-white shadow-sm'
                      : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'
                  }`}
                >
                  {dept.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDoctors.map((doc, idx) => {
              const dept = departments.find((d) => d.id === doc.departmentId)!;
              return (
                <Reveal key={doc.id} delayMs={idx * 60}>
                  <SpotlightCard className="flex h-full flex-col p-5">
                    <div className="flex items-center gap-3.5">
                      <DoctorAvatar doctor={doc} size="md" />
                      <div>
                        <h3 className="font-display text-base font-bold text-white">
                          {doc.name}
                        </h3>
                        <p className="text-xs font-medium text-[#3B93F2]">
                          {doc.specialization}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {doc.qualification} · {doc.experienceYears} yrs exp
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5">
                      <DoctorStatusBadge status={doc.status} />
                      <span className="text-xs font-medium text-slate-400">
                        {dept.name} · {doc.room}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {doc.availableDays.map((day) => (
                        <span
                          key={day}
                          className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-300"
                        >
                          {day}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-2">
                      <span className="text-xs text-slate-400">
                        Next slot:{' '}
                        <strong className="text-white tabular-nums">{doc.nextSlot}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={handleBookNow}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#2DD4BF]/30 bg-[#20B8A5]/15 px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] hover:bg-[#20B8A5] hover:text-[#051815] transition-colors"
                      >
                        Book Visit <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Departments Section */}
      <section id="departments" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
              Campus Medical Wings
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
              Specialized Health Departments
            </h2>
            <p className="mt-3 text-slate-400">
              Dedicated token queues per department keep wait times accurate and predictable.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept, idx) => {
            const stats = getQueueStats(dept.id);
            const deptDocs = doctors.filter((d) => d.departmentId === dept.id);
            return (
              <Reveal key={dept.id} delayMs={idx * 70}>
                <SpotlightCard className="flex h-full flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#3B93F2]/30 bg-[#2878C8]/15 text-[#60A5FA]">
                        {DEPT_ICONS[dept.id]}
                      </div>
                      <span className="rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white tabular-nums">
                        Serving {stats.currentlyServing?.tokenNumber ?? 'Open'}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-white">
                      {dept.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {dept.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4 text-xs text-slate-400">
                    <div className="flex items-center justify-between">
                      <span>
                        {dept.room} · {deptDocs.length} Doctor{deptDocs.length > 1 ? 's' : ''}
                      </span>
                      <span className="font-semibold text-[#2DD4BF] tabular-nums">
                        {stats.waitingList.length} waiting
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span>{dept.hours}</span>
                      <button
                        type="button"
                        onClick={handleBookNow}
                        className="font-semibold text-[#3B93F2] hover:text-[#2DD4BF] transition-colors"
                      >
                        Book Slot →
                      </button>
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Core Platform Features */}
      <section className="border-y border-white/10 bg-[#0B1424]/75 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
                Built for Campus Care
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                Everything Needed for Stress-Free Visits
              </h2>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Live Queue Tracking',
                desc: 'Watch current serving tokens, patients ahead, and dynamic wait times update in real time.',
                icon: <Activity className="h-5 w-5 text-[#3B93F2]" />,
              },
              {
                title: 'Digital Tokens',
                desc: 'Eliminate paper slips with instant department-coded tokens tied to your student ID.',
                icon: <Ticket className="h-5 w-5 text-[#2DD4BF]" />,
              },
              {
                title: 'Appointment History',
                desc: 'Access past visit summaries, doctor diagnosis notes, and prescribed care plans anytime.',
                icon: <FileText className="h-5 w-5 text-[#3B93F2]" />,
              },
              {
                title: 'Follow-Up Reminders',
                desc: 'Automated alerts notify you when your turn approaches or when a follow-up check is due.',
                icon: <BellRing className="h-5 w-5 text-[#2DD4BF]" />,
              },
            ].map((feat, idx) => (
              <Reveal key={feat.title} delayMs={idx * 70}>
                <SpotlightCard className="h-full p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/5">
                    {feat.icon}
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {feat.desc}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Campus Support Section */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
              Campus Health Desk
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
              Need Assistance?
            </h2>
            <p className="mt-3 text-slate-400">
              Reach our reception desk for urgent campus triage, medical certificate verification, or accessibility accommodations.
            </p>

            <div className="mt-6 space-y-4">
              <SpotlightCard className="flex items-start gap-3.5 p-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#3B93F2]" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    University Health &amp; Wellness Centre
                  </p>
                  <p className="text-xs text-slate-400">
                    Academic Block C, North Campus · Open Mon–Sat, 8:30 AM – 7:00 PM
                  </p>
                </div>
              </SpotlightCard>

              <SpotlightCard className="flex items-start gap-3.5 p-4">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#2DD4BF]" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    24/7 Campus Medical Helpline
                  </p>
                  <p className="text-xs text-slate-400">
                    Ext. 4111 · +91 11 2659 4111 (Ambulance &amp; Emergency Triage)
                  </p>
                </div>
              </SpotlightCard>

              <SpotlightCard className="flex items-start gap-3.5 p-4">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3B93F2]" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Are you Clinic Staff?
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Switch to the Staff Console to call next tokens and manage doctor statuses.
                  </p>
                  <button
                    type="button"
                    onClick={() => loginAsStaff('console')}
                    className="mt-2 text-xs font-semibold text-[#2DD4BF] hover:underline"
                  >
                    Launch Staff Console →
                  </button>
                </div>
              </SpotlightCard>
            </div>
          </div>

          <div className="lg:col-span-7">
            <SpotlightCard hoverable={false} className="p-6 sm:p-8">
              <h3 className="font-display text-xl font-bold text-white">
                Send a Message to Front Desk
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Non-urgent inquiries typically receive a response within 30 minutes during OPD hours.
              </p>

              {contactSubmitted ? (
                <div className="mt-6 rounded-xl border border-[#2DD4BF]/35 bg-[#20B8A5]/10 p-5">
                  <div className="flex items-center gap-2.5 text-[#2DD4BF]">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="font-semibold">
                      Message received by Campus Health Desk
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-300">
                    Our reception coordinator will follow up via your campus email shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactSubmitted(false)}
                    className="mt-4 text-xs font-semibold text-[#3B93F2] hover:underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) =>
                          setContactForm((p) => ({ ...p, name: e.target.value }))
                        }
                        placeholder="Aarav Mehta"
                        className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#20B8A5]/20 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Campus Email
                      </label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) =>
                          setContactForm((p) => ({ ...p, email: e.target.value }))
                        }
                        placeholder="name@campus.edu"
                        className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#20B8A5]/20 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Inquiry
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm((p) => ({ ...p, message: e.target.value }))
                      }
                      placeholder="How can our campus clinic team assist you?"
                      className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#20B8A5]/20 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#20B8A5]/15 hover:brightness-110 transition-all"
                  >
                    Send Message
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* Professional Footer */}
      <footer className="border-t border-white/10 bg-[#050A13] text-slate-400">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <Logo />
              <p className="mt-4 text-xs leading-relaxed text-slate-400">
                Smart appointment scheduling, digital tokens, and real-time queue transparency for university campus health centres.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Student Portal
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => loginAsStudent('overview')}
                    className="hover:text-[#2DD4BF] transition-colors"
                  >
                    Dashboard Overview
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => loginAsStudent('book')}
                    className="hover:text-[#2DD4BF] transition-colors"
                  >
                    Book Appointment
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setView('public-queue')}
                    className="hover:text-[#2DD4BF] transition-colors"
                  >
                    Live Queue Tracker
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => loginAsStudent('history')}
                    className="hover:text-[#2DD4BF] transition-colors"
                  >
                    Visit History
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Clinic Operations
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => loginAsStaff('console')}
                    className="hover:text-[#2DD4BF] transition-colors"
                  >
                    Staff Queue Console
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => loginAsStaff('appointments')}
                    className="hover:text-[#2DD4BF] transition-colors"
                  >
                    Manage Appointments
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => loginAsStaff('doctors')}
                    className="hover:text-[#2DD4BF] transition-colors"
                  >
                    Doctor Availability
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Campus Hours
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>Mon – Fri: 8:30 AM – 7:00 PM</li>
                <li>Saturday: 9:00 AM – 3:00 PM</li>
                <li>Emergency Triage: 24/7</li>
                <li className="text-[#2DD4BF]">Helpline: Ext. 4111</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>© 2026 Clinic Queue · University Health &amp; Wellness Centre</p>
            <p className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#2DD4BF]" />
              Interactive Frontend Demo (Simulated Queue Data)
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

function Building2Icon() {
  return (
    <svg
      className="h-4 w-4 text-[#3B93F2]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      <path d="M10 6h4" />
      <path d="M10 10h4" />
      <path d="M10 14h4" />
      <path d="M10 18h4" />
    </svg>
  );
}
