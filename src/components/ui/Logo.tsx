import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
  onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', onClick }) => {
  const iconBox =
    size === 'sm'
      ? 'h-8 w-8 rounded-lg'
      : size === 'lg'
      ? 'h-10 w-10 rounded-xl'
      : 'h-9 w-9 rounded-xl';
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5 text-left focus:outline-none"
    >
      <div
        className={`${iconBox} relative flex items-center justify-center bg-gradient-to-br from-[#163A5F] to-[#0F2440] text-white shadow-md shadow-[#20B8A5]/10 ring-1 ring-white/15 transition-all duration-200 group-hover:scale-[1.04] group-hover:ring-[#2DD4BF]/50`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 5V19M5 12H19"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="18.5" cy="5.5" r="2.6" fill="#2DD4BF" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span
          className={`font-display ${textSize} font-bold tracking-tight leading-none text-white`}
        >
          Clinic<span className="text-[#2DD4BF]">Queue</span>
        </span>
        <span className="mt-0.5 text-[10px] font-medium tracking-wider uppercase text-slate-400">
          Campus Health Centre
        </span>
      </div>
    </button>
  );
};
