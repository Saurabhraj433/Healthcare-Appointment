import React from 'react';
import { Activity, Pause, Play, RotateCcw, ShieldCheck } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { RadarDot } from './MotionPrimitives';

interface SimulatedDataBannerProps {
  compact?: boolean;
  onOpenStaff?: () => void;
}

export const SimulatedDataBanner: React.FC<SimulatedDataBannerProps> = ({
  compact = false,
  onOpenStaff,
}) => {
  const { simulationEnabled, setSimulationEnabled, lastUpdatedAt, resetDemoData } =
    useClinic();

  if (compact) {
    return (
      <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/10 bg-[#0F1B2E]/90 px-3 py-1.5 text-xs text-slate-300 shadow-sm backdrop-blur-md">
        <span className="inline-flex items-center gap-2 font-medium text-slate-100">
          <RadarDot color={simulationEnabled ? 'teal' : 'blue'} />
          Simulated Live Data
        </span>
        <span className="text-slate-600">|</span>
        <span className="tabular-nums text-slate-400">Sync {lastUpdatedAt}</span>
        <button
          type="button"
          onClick={() => setSimulationEnabled(!simulationEnabled)}
          className="inline-flex items-center gap-1 rounded-full bg-white/8 px-2.5 py-0.5 font-medium text-[#2DD4BF] hover:bg-[#20B8A5]/20 transition-colors"
        >
          {simulationEnabled ? (
            <>
              <Pause className="h-3 w-3" /> Pause
            </>
          ) : (
            <>
              <Play className="h-3 w-3" /> Auto (15s)
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/12 bg-[#0E1A2D]/90 px-4 py-3.5 text-xs text-slate-300 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3 sm:items-center">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#20B8A5]/15 text-[#2DD4BF] ring-1 ring-[#20B8A5]/30 sm:mt-0">
          <Activity className="h-4 w-4" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-white">
              Simulated Clinic Queue Environment
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-300 tabular-nums">
              <RadarDot color={simulationEnabled ? 'teal' : 'blue'} />
              Last sync: {lastUpdatedAt}
            </span>
          </div>
          <p className="mt-0.5 text-slate-400">
            Mock campus queue data is synchronized locally across Student &amp; Staff portals. No external hospital backend is connected.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setSimulationEnabled(!simulationEnabled)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-medium transition-all ${
            simulationEnabled
              ? 'border-[#2DD4BF]/40 bg-[#20B8A5]/20 text-[#2DD4BF]'
              : 'border-white/12 bg-white/5 text-slate-200 hover:bg-white/10'
          }`}
        >
          {simulationEnabled ? (
            <>
              <Pause className="h-3.5 w-3.5" /> Pause Auto-Tick
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" /> Auto-Simulate (15s)
            </>
          )}
        </button>

        {onOpenStaff && (
          <button
            type="button"
            onClick={onOpenStaff}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#3B93F2]/35 bg-[#2878C8]/15 px-3 py-1.5 font-medium text-[#7CC0FF] hover:bg-[#2878C8]/25 transition-colors"
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Open Staff Console
          </button>
        )}

        <button
          type="button"
          onClick={resetDemoData}
          title="Reset all demo appointments and queue tokens"
          className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/5 px-2.5 py-1.5 font-medium text-slate-300 hover:bg-white/10 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>
    </div>
  );
};
