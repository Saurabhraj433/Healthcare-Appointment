import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { StudentTab } from '../../types/clinic';
import { Logo } from '../ui/Logo';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  initialPortal?: 'student' | 'staff';
  redirectStudentTab?: StudentTab;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  initialPortal = 'student',
  redirectStudentTab = 'overview',
  onClose,
}) => {
  const { loginAsStudent, loginAsStaff, profile, updateProfile } = useClinic();
  const [portal, setPortal] = useState<'student' | 'staff'>(initialPortal);
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState(profile.name);
  const [email, setEmail] = useState(
    initialPortal === 'staff' ? 'coordinator@clinic.campus.edu' : profile.email
  );
  const [password, setPassword] = useState('campus-demo-2026');
  const [studentIdInput, setStudentIdInput] = useState(profile.studentId);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handlePortalSwitch = (nextPortal: 'student' | 'staff') => {
    setPortal(nextPortal);
    setError('');
    setEmail(
      nextPortal === 'staff' ? 'coordinator@clinic.campus.edu' : profile.email
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid campus email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (portal === 'student') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (mode === 'register' && !studentIdInput.trim()) {
        setError('Please enter your university student ID.');
        return;
      }
    }

    setLoading(true);
    await new Promise((res) => setTimeout(res, 450));
    setLoading(false);

    if (portal === 'student') {
      updateProfile({
        name: fullName.trim(),
        email: email.trim(),
        ...(mode === 'register' ? { studentId: studentIdInput.trim() } : {}),
      });
      loginAsStudent(redirectStudentTab);
    } else {
      loginAsStaff('console');
    }
    onClose();
  };

  const handleInstantDemo = () => {
    if (portal === 'student') {
      if (fullName.trim()) {
        updateProfile({ name: fullName.trim() });
      }
      loginAsStudent(redirectStudentTab);
    } else {
      loginAsStaff('console');
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040811]/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="animate-modal-in relative w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#0E1A2D] shadow-[0_24px_64px_rgba(0,0,0,0.75)]">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <Logo size="sm" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Close sign in dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-5">
            <h2
              id="auth-modal-title"
              className="font-display text-xl font-bold text-white"
            >
              {portal === 'student'
                ? mode === 'login'
                  ? 'Student Health Portal'
                  : 'Activate Student Account'
                : 'Clinic Staff Console'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {portal === 'student'
                ? 'Book campus appointments, receive digital tokens, and track live queues.'
                : 'Manage department queues, call next tokens, and update doctor availability.'}
            </p>
          </div>

          {/* Role Toggle */}
          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#070D18] p-1">
            <button
              type="button"
              onClick={() => handlePortalSwitch('student')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-all ${
                portal === 'student'
                  ? 'bg-[#163A5F] text-white shadow-sm ring-1 ring-white/15'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="h-4 w-4 text-[#3B93F2]" />
              Student
            </button>
            <button
              type="button"
              onClick={() => handlePortalSwitch('staff')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-all ${
                portal === 'staff'
                  ? 'bg-[#163A5F] text-white shadow-sm ring-1 ring-white/15'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Building2 className="h-4 w-4 text-[#2DD4BF]" />
              Clinic Staff
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {portal === 'student' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#20B8A5]/20 focus:outline-none"
                />
              </div>
            )}

            {portal === 'student' && mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  University Student ID
                </label>
                <input
                  type="text"
                  value={studentIdInput}
                  onChange={(e) => setStudentIdInput(e.target.value)}
                  placeholder="STU-2024-0842"
                  className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#20B8A5]/20 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Campus Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#070D18] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#20B8A5]/20 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#070D18] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#20B8A5]/20 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/35 bg-rose-500/12 px-3 py-2 text-xs font-medium text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#20B8A5]/20 hover:brightness-110 disabled:opacity-60 transition-all"
            >
              {loading
                ? 'Signing in...'
                : portal === 'student'
                ? mode === 'login'
                  ? 'Sign in to Student Portal'
                  : 'Create Student Account'
                : 'Open Clinic Staff Dashboard'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Instant Demo Access */}
          <div className="mt-4 rounded-xl border border-[#2DD4BF]/25 bg-[#20B8A5]/10 p-3.5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
              <div className="flex-1">
                <p className="text-xs font-semibold text-white">
                  One-Click Demo Access
                </p>
                <p className="mt-0.5 text-xs text-slate-300">
                  {portal === 'student'
                    ? `Preview as ${profile.name} (${profile.studentId}) with active token GM-108.`
                    : 'Preview as Front Desk Coordinator with full queue calling & doctor controls.'}
                </p>
                <button
                  type="button"
                  onClick={handleInstantDemo}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2DD4BF] hover:text-white transition-colors"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {portal === 'student'
                    ? 'Enter Student Demo Instantly'
                    : 'Enter Staff Console Instantly'}
                </button>
              </div>
            </div>
          </div>

          {portal === 'student' && (
            <p className="mt-4 text-center text-xs text-slate-400">
              {mode === 'login' ? 'New student on campus?' : 'Already registered?'}{' '}
              <button
                type="button"
                onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                className="font-semibold text-[#3B93F2] hover:underline"
              >
                {mode === 'login' ? 'Activate account' : 'Sign in instead'}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
