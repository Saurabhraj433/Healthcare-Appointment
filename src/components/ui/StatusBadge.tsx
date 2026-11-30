import React from 'react';
import { AppointmentStatus, DoctorStatus } from '../../types/clinic';
import { RadarDot } from './MotionPrimitives';

export const DoctorStatusBadge: React.FC<{ status: DoctorStatus }> = ({ status }) => {
  const styles: Record<DoctorStatus, string> = {
    Available: 'bg-[#20B8A5]/15 text-[#2DD4BF] border-[#20B8A5]/35',
    'In Consultation': 'bg-[#2878C8]/20 text-[#60A5FA] border-[#3B93F2]/35',
    'On Break': 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  };

  const dot: Record<DoctorStatus, string> = {
    Available: 'bg-[#2DD4BF]',
    'In Consultation': 'bg-[#3B93F2]',
    'On Break': 'bg-amber-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot[status]}`} />
      {status}
    </span>
  );
};

export const AppointmentStatusBadge: React.FC<{ status: AppointmentStatus }> = ({
  status,
}) => {
  const styles: Record<AppointmentStatus, string> = {
    Upcoming: 'bg-[#2878C8]/20 text-[#7CC0FF] border-[#3B93F2]/35',
    'In Queue': 'bg-[#20B8A5]/15 text-[#2DD4BF] border-[#20B8A5]/35',
    'In Consultation':
      'bg-gradient-to-r from-[#2878C8] to-[#20B8A5] text-white border-transparent shadow-sm',
    Completed: 'bg-slate-800/80 text-slate-300 border-slate-700',
    Cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    Skipped: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
};

export const TurnStatusBadge: React.FC<{
  status: 'Waiting' | 'Almost Your Turn' | 'Your Turn' | 'Completed' | 'Not in Queue';
}> = ({ status }) => {
  const styles = {
    Waiting: 'bg-slate-800/90 text-slate-200 border-slate-700',
    'Almost Your Turn': 'bg-amber-500/15 text-amber-300 border-amber-400/35',
    'Your Turn':
      'bg-[#20B8A5] text-[#051815] border-[#2DD4BF] shadow-[0_0_20px_rgba(45,212,191,0.45)] font-bold',
    Completed: 'bg-[#2878C8]/20 text-[#7CC0FF] border-[#3B93F2]/35',
    'Not in Queue': 'bg-slate-800/70 text-slate-400 border-slate-700/70',
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${styles[status]}`}
    >
      {status === 'Your Turn' && <span className="h-2 w-2 rounded-full bg-[#051815] live-dot" />}
      {status === 'Almost Your Turn' && <RadarDot color="amber" />}
      {status === 'Waiting' && <RadarDot color="blue" />}
      {status}
    </span>
  );
};
