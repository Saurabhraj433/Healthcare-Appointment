import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}

/**
 * Staggered scroll/mount reveal with blur-to-crisp cubic-bezier entrance.
 * Safe in SSR (renders visible immediately if IntersectionObserver is unavailable).
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  delayMs = 0,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(
    () => typeof window === 'undefined' || !('IntersectionObserver' in window)
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delayMs}ms`,
        transitionDuration: '560ms',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`transition-all ${
        visible
          ? 'opacity-100 translate-y-0 blur-0'
          : 'opacity-0 translate-y-4 blur-[3px]'
      } ${className}`}
    >
      {children}
    </div>
  );
};

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverable?: boolean;
}

/**
 * Dark-glass card with cursor-tracking medical-teal spotlight glow.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  hoverable = true,
  onMouseMove,
  ...rest
}) => {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
    onMouseMove?.(e);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`saas-card spotlight-card ${hoverable ? 'saas-card-hover' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

/**
 * Clinical EKG / Heartbeat animated SVG trace unique to healthcare telemetry.
 */
export const PulseWave: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 220 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`h-7 w-40 ${className}`}
    aria-hidden="true"
  >
    <path
      d="M2 18 H44 L54 18 L61 9 L69 27 L77 5 L85 31 L93 15 L100 18 H148 L156 12 L163 23 L170 18 H218"
      stroke="rgba(45, 212, 191, 0.16)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2 18 H44 L54 18 L61 9 L69 27 L77 5 L85 31 L93 15 L100 18 H148 L156 12 L163 23 L170 18 H218"
      stroke="url(#ekg-grad)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="animate-ekg"
    />
    <defs>
      <linearGradient id="ekg-grad" x1="0" y1="0" x2="220" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2878C8" stopOpacity="0.2" />
        <stop offset="50%" stopColor="#20B8A5" stopOpacity="1" />
        <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.9" />
      </linearGradient>
    </defs>
  </svg>
);

export const RadarDot: React.FC<{ color?: 'teal' | 'blue' | 'amber' }> = ({
  color = 'teal',
}) => {
  const ring =
    color === 'amber'
      ? 'bg-amber-400'
      : color === 'blue'
      ? 'bg-[#3B93F2]'
      : 'bg-[#2DD4BF]';
  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
      <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-radar ${ring}`} />
      <span className={`relative inline-flex h-2 w-2 rounded-full ${ring}`} />
    </span>
  );
};
