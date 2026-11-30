import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bone,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  HeartPulse,
  Loader2,
  Sparkles,
  Stethoscope,
  Ticket,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { TIME_SLOTS, TODAY_ISO } from '../../data/mockData';
import { Appointment, DepartmentId } from '../../types/clinic';
import { DoctorAvatar } from '../ui/DoctorAvatar';
import { SpotlightCard } from '../ui/MotionPrimitives';
import { DoctorStatusBadge } from '../ui/StatusBadge';

const DEPT_ICONS: Record<DepartmentId, React.ReactNode> = {
  general: <Stethoscope className="h-5 w-5" />,
  dental: <Sparkles className="h-5 w-5" />,
  dermatology: <HeartPulse className="h-5 w-5" />,
  orthopaedics: <Bone className="h-5 w-5" />,
  eyecare: <Eye className="h-5 w-5" />,
};

const STEPS = [
  { num: 1, label: 'Department' },
  { num: 2, label: 'Doctor' },
  { num: 3, label: 'Date & Slot' },
  { num: 4, label: 'Confirm' },
];

export const BookAppointment: React.FC = () => {
  const {
    departments,
    doctors,
    appointments,
    getQueueStats,
    bookAppointment,
    setStudentTab,
    setTrackedToken,
  } = useClinic();

  const [step, setStep] = useState<number>(1);
  const [selectedDeptId, setSelectedDeptId] = useState<DepartmentId | null>(null);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_ISO);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>('');
  const [confirmedAppointment, setConfirmedAppointment] =
    useState<Appointment | null>(null);

  const selectedDept = useMemo(
    () => departments.find((d) => d.id === selectedDeptId) || null,
    [departments, selectedDeptId]
  );

  const deptDoctors = useMemo(
    () => doctors.filter((d) => d.departmentId === selectedDeptId),
    [doctors, selectedDeptId]
  );

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.id === selectedDoctorId) || null,
    [doctors, selectedDoctorId]
  );

  const upcomingDates = useMemo(() => {
    const list: { iso: string; label: string; sub: string }[] = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const iso = d.toISOString().split('T')[0];
      const label =
        i === 0
          ? 'Today'
          : i === 1
          ? 'Tomorrow'
          : d.toLocaleDateString('en-US', { weekday: 'short' });
      const sub = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      list.push({ iso, label, sub });
    }
    return list;
  }, []);

  const bookedSlots = useMemo(() => {
    const baseUnavailable = new Set(['09:20 AM', '10:00 AM', '02:40 PM']);
    appointments
      .filter(
        (a) =>
          a.doctorId === selectedDoctorId &&
          a.date === selectedDate &&
          a.status !== 'Cancelled'
      )
      .forEach((a) => baseUnavailable.add(a.timeSlot));
    return baseUnavailable;
  }, [appointments, selectedDate, selectedDoctorId]);

  const handleNext = () => {
    setValidationError('');
    if (step === 1 && !selectedDeptId) {
      setValidationError('Please select a medical department to continue.');
      return;
    }
    if (step === 2 && !selectedDoctorId) {
      setValidationError('Please choose a doctor for your consultation.');
      return;
    }
    if (step === 3) {
      if (!selectedDate) {
        setValidationError('Please choose an appointment date.');
        return;
      }
      if (!selectedSlot) {
        setValidationError('Please select an available time slot.');
        return;
      }
      if (reason.trim().length < 5) {
        setValidationError(
          'Please enter a brief reason for your visit (at least 5 characters).'
        );
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleBack = () => {
    setValidationError('');
    setSubmitError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleConfirmBooking = async () => {
    if (!selectedDeptId || !selectedDoctorId || !selectedSlot) return;
    setSubmitError('');
    setIsSubmitting(true);
    try {
      const created = await bookAppointment({
        departmentId: selectedDeptId,
        doctorId: selectedDoctorId,
        date: selectedDate,
        timeSlot: selectedSlot,
        reason,
      });
      setConfirmedAppointment(created);
    } catch {
      setSubmitError('Unable to finalize booking right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetWizard = () => {
    setConfirmedAppointment(null);
    setStep(1);
    setSelectedDeptId(null);
    setSelectedDoctorId(null);
    setSelectedDate(TODAY_ISO);
    setSelectedSlot('');
    setReason('');
    setValidationError('');
    setSubmitError('');
  };

  if (confirmedAppointment) {
    const doc = doctors.find((d) => d.id === confirmedAppointment.doctorId);
    const dept = departments.find((d) => d.id === confirmedAppointment.departmentId);

    return (
      <div className="mx-auto max-w-2xl animate-fade-up">
        <SpotlightCard hoverable={false} className="overflow-hidden border-[#2DD4BF]/35">
          <div className="border-b border-white/10 bg-[#20B8A5]/12 px-6 py-6 sm:px-8">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#20B8A5] text-[#051815] shadow-lg shadow-[#20B8A5]/30">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
                  Appointment Confirmed
                </span>
                <h2 className="font-display text-2xl font-bold text-white">
                  Digital Token Generated
                </h2>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="animate-token-pop flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#2DD4BF]/35 bg-[#070D18]/90 p-6 sm:flex-row">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
                  Your Digital Token
                </p>
                <p className="mt-1 font-display text-4xl font-extrabold tracking-tight tabular-nums text-white sm:text-5xl">
                  {confirmedAppointment.tokenNumber}
                </p>
                <p className="mt-1.5 text-xs text-slate-400">
                  Appointment ID:{' '}
                  <span className="font-semibold text-slate-200 tabular-nums">
                    {confirmedAppointment.id}
                  </span>
                </p>
              </div>
              <div className="rounded-xl border border-white/12 bg-white/5 px-4 py-3 text-center">
                <Ticket className="mx-auto h-5 w-5 text-[#2DD4BF]" />
                <p className="mt-1 text-xs font-semibold text-[#2DD4BF]">
                  {confirmedAppointment.date === TODAY_ISO
                    ? 'Added to Live Queue'
                    : 'Scheduled'}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#070D18]/60 p-4">
                <p className="text-xs font-medium text-slate-400">Department</p>
                <p className="mt-1 font-semibold text-white">{dept?.name}</p>
                <p className="text-xs text-slate-400">{dept?.room}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#070D18]/60 p-4">
                <p className="text-xs font-medium text-slate-400">Doctor</p>
                <p className="mt-1 font-semibold text-white">{doc?.name}</p>
                <p className="text-xs text-slate-400">{doc?.specialization}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#070D18]/60 p-4">
                <p className="text-xs font-medium text-slate-400">Date</p>
                <p className="mt-1 font-semibold tabular-nums text-white">
                  {confirmedAppointment.date}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#070D18]/60 p-4">
                <p className="text-xs font-medium text-slate-400">Time Slot</p>
                <p className="mt-1 font-semibold tabular-nums text-white">
                  {confirmedAppointment.timeSlot}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setTrackedToken(confirmedAppointment.tokenNumber);
                  setStudentTab('queue');
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#20B8A5]/20 hover:brightness-110 transition-all"
              >
                <Activity className="h-4 w-4" />
                View Live Queue
              </button>
              <button
                type="button"
                onClick={handleResetWizard}
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Book Another Visit
              </button>
            </div>
          </div>
        </SpotlightCard>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SpotlightCard hoverable={false} className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Book Campus Appointment
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Select your department, doctor, and preferred slot to generate a digital queue token.
            </p>
          </div>
          <span className="inline-flex items-center self-start rounded-full border border-[#2DD4BF]/30 bg-[#20B8A5]/15 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
            Step {step} of 4
          </span>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-4">
          {STEPS.map((s) => {
            const isCompleted = step > s.num;
            const isCurrent = step === s.num;
            return (
              <button
                key={s.num}
                type="button"
                disabled={s.num > step}
                onClick={() => {
                  if (s.num < step) setStep(s.num);
                }}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                  isCurrent
                    ? 'border-[#3B93F2] bg-[#2878C8]/15'
                    : isCompleted
                    ? 'border-[#2DD4BF]/35 bg-[#20B8A5]/10 hover:bg-[#20B8A5]/15'
                    : 'border-white/10 bg-white/5 opacity-50'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isCurrent
                      ? 'bg-[#3B93F2] text-white'
                      : isCompleted
                      ? 'bg-[#20B8A5] text-[#051815]'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : s.num}
                </span>
                <span className="hidden text-xs font-semibold text-white sm:inline">
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </SpotlightCard>

      {(validationError || submitError) && (
        <div className="animate-fade-up flex items-center gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/12 px-4 py-3 text-sm font-medium text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{validationError || submitError}</span>
        </div>
      )}

      <SpotlightCard hoverable={false} className="p-6">
        <div key={step} className="animate-fade-up">
          {step === 1 && (
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                1. Select Department
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Choose the campus medical unit suited to your symptoms or consultation need.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {departments.map((dept) => {
                  const stats = getQueueStats(dept.id);
                  const selected = selectedDeptId === dept.id;
                  const docCount = doctors.filter((d) => d.departmentId === dept.id).length;

                  return (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => {
                        setSelectedDeptId(dept.id);
                        setSelectedDoctorId(null);
                        setValidationError('');
                      }}
                      className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                        selected
                          ? 'border-[#2DD4BF] bg-[#20B8A5]/12 ring-2 ring-[#2DD4BF]/25'
                          : 'border-white/10 bg-[#070D18]/70 hover:border-white/25 hover:bg-white/5'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                              selected
                                ? 'bg-[#20B8A5] text-[#051815]'
                                : 'bg-white/8 text-[#3B93F2]'
                            }`}
                          >
                            {DEPT_ICONS[dept.id]}
                          </div>
                          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-slate-200 tabular-nums">
                            {stats.waitingList.length} in queue
                          </span>
                        </div>
                        <h3 className="mt-4 font-display text-base font-bold text-white">
                          {dept.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {dept.description}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-400">
                        <span>
                          {dept.room} · {docCount} Doctor{docCount > 1 ? 's' : ''}
                        </span>
                        <span className="font-medium text-[#2DD4BF]">
                          ~{dept.avgConsultationMins} min / visit
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                2. Select Doctor · {selectedDept?.name}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Review doctor specialization, consultation days, and current availability.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {deptDoctors.map((doc) => {
                  const selected = selectedDoctorId === doc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        setSelectedDoctorId(doc.id);
                        setValidationError('');
                      }}
                      className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                        selected
                          ? 'border-[#2DD4BF] bg-[#20B8A5]/12 ring-2 ring-[#2DD4BF]/25'
                          : 'border-white/10 bg-[#070D18]/70 hover:border-white/25 hover:bg-white/5'
                      }`}
                    >
                      <div>
                        <div className="flex items-start gap-3.5">
                          <DoctorAvatar doctor={doc} size="lg" />
                          <div className="min-w-0 flex-1">
                            <h3 className="font-display text-base font-bold text-white">
                              {doc.name}
                            </h3>
                            <p className="text-xs font-medium text-[#3B93F2]">
                              {doc.specialization}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {doc.qualification} · {doc.experienceYears} yrs
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                          <DoctorStatusBadge status={doc.status} />
                          <span className="text-xs font-medium text-slate-400">
                            {doc.room}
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
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                        <span className="text-slate-400">
                          Next available:{' '}
                          <strong className="text-white">{doc.nextSlot}</strong>
                        </span>
                        {selected && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#2DD4BF]">
                            <CheckCircle2 className="h-4 w-4" /> Selected
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  3. Select Date &amp; Time Slot
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Booking for <strong className="text-white">Today</strong> automatically places your digital token in the Live Queue.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Appointment Date
                </label>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                  {upcomingDates.map((d) => {
                    const active = selectedDate === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => {
                          setSelectedDate(d.iso);
                          setSelectedSlot('');
                        }}
                        className={`rounded-xl border px-3 py-2.5 text-center transition-all ${
                          active
                            ? 'border-[#2DD4BF] bg-[#20B8A5]/20 text-white shadow-sm'
                            : 'border-white/10 bg-[#070D18]/70 text-slate-200 hover:bg-white/5'
                        }`}
                      >
                        <p className="text-xs font-bold">{d.label}</p>
                        <p
                          className={`text-[11px] ${
                            active ? 'text-[#2DD4BF]' : 'text-slate-400'
                          }`}
                        >
                          {d.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <input
                    type="date"
                    min={TODAY_ISO}
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedSlot('');
                    }}
                    aria-label="Custom appointment date"
                    className="rounded-lg border border-white/12 bg-[#070D18] px-3 py-1.5 text-xs font-medium text-white focus:border-[#2DD4BF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Available Time Slots
                  </label>
                  <span className="text-xs text-slate-500">
                    Dimmed slots are already reserved
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {TIME_SLOTS.map((slot) => {
                    const isBooked = bookedSlots.has(slot);
                    const isSelected = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => {
                          setSelectedSlot(slot);
                          setValidationError('');
                        }}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold tabular-nums transition-all ${
                          isBooked
                            ? 'cursor-not-allowed border-white/5 bg-white/[0.02] text-slate-600 line-through'
                            : isSelected
                            ? 'border-[#2DD4BF] bg-gradient-to-r from-[#2878C8] to-[#20B8A5] text-white shadow-sm'
                            : 'border-white/12 bg-[#070D18]/70 text-slate-200 hover:border-[#2DD4BF]/50 hover:bg-white/5'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Reason for Visit / Symptoms
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value);
                    setValidationError('');
                  }}
                  placeholder="Briefly describe your symptoms or consultation purpose..."
                  className="w-full rounded-xl border border-white/12 bg-[#070D18] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#20B8A5]/20 focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                4. Review &amp; Confirm Appointment
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Please verify your booking details before generating your digital queue token.
              </p>

              <div className="mt-5 rounded-2xl border border-white/12 bg-[#070D18]/80 p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Department
                    </p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {selectedDept?.name}
                    </p>
                    <p className="text-xs text-slate-400">{selectedDept?.room}</p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Consulting Doctor
                    </p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {selectedDoctor?.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {selectedDoctor?.specialization}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Date &amp; Time
                    </p>
                    <p className="mt-1 text-sm font-bold tabular-nums text-white">
                      {selectedDate} at {selectedSlot}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Queue Mode
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#2DD4BF]">
                      {selectedDate === TODAY_ISO
                        ? 'Instant Live Queue Entry'
                        : 'Scheduled Future Slot'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-white/10 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Reason for Visit
                  </p>
                  <p className="mt-1 text-sm text-slate-200">{reason}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 1 || isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-40 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2878C8] to-[#20B8A5] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#20B8A5]/15 hover:brightness-110 transition-all"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirmBooking}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#20B8A5] px-6 py-2.5 text-sm font-bold text-[#051815] shadow-lg shadow-[#20B8A5]/25 hover:bg-[#2DD4BF] disabled:opacity-70 transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Token...
                </>
              ) : (
                <>
                  Confirm &amp; Generate Token
                  <CheckCircle2 className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      </SpotlightCard>
    </div>
  );
};
