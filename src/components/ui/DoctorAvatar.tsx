import React from 'react';
import { Doctor } from '../../types/clinic';

interface DoctorAvatarProps {
  doctor: Pick<Doctor, 'name' | 'initials' | 'avatarBg' | 'avatarAccent' | 'status'>;
  size?: 'sm' | 'md' | 'lg';
  showStatusDot?: boolean;
}

export const DoctorAvatar: React.FC<DoctorAvatarProps> = ({
  doctor,
  size = 'md',
  showStatusDot = true,
}) => {
  const dims =
    size === 'sm'
      ? 'h-10 w-10 text-xs'
      : size === 'lg'
      ? 'h-14 w-14 text-base'
      : 'h-12 w-12 text-sm';

  const dotColor =
    doctor.status === 'Available'
      ? 'bg-[#2DD4BF] shadow-[0_0_8px_rgba(45,212,191,0.8)]'
      : doctor.status === 'In Consultation'
      ? 'bg-[#3B93F2] shadow-[0_0_8px_rgba(59,147,242,0.8)]'
      : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]';

  return (
    <div className="relative inline-flex shrink-0">
      <div
        className={`${dims} relative flex items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-[#163A5F]/90 to-[#0B1424] font-display font-bold tracking-tight text-white shadow-inner`}
        aria-label={doctor.name}
      >
        <svg
          className="absolute inset-0 h-full w-full rounded-2xl opacity-20 text-[#2DD4BF]"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="32" cy="24" r="10" fill="currentColor" />
          <path d="M14 54C14 43 22 37 32 37C42 37 50 43 50 54" fill="currentColor" />
        </svg>
        <span className="relative z-10 text-slate-100">{doctor.initials}</span>
      </div>
      {showStatusDot && (
        <span
          title={doctor.status}
          className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#0E1A2D] ${dotColor}`}
        />
      )}
    </div>
  );
};
