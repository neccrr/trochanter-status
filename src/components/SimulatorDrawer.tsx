import { AlertTriangle, CheckCircle2, Flame, RotateCcw, X } from 'lucide-react';
import {
  OUTAGE_PRESETS,
  type OutagePresetId,
} from '../services/statusService';

interface SimulatorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activePreset: OutagePresetId;
  onSelectPreset: (preset: OutagePresetId) => void;
}

export function SimulatorDrawer({
  isOpen,
  onClose,
  activePreset,
  onSelectPreset,
}: SimulatorDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="simulator-drawer-title"
    >
      <div className="w-full max-w-md h-full bg-[#181B1F] border-l border-[#2C3235] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#2C3235] flex items-center justify-between bg-[#1A1D23]">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#FF9830]" />
            <div>
              <h2
                id="simulator-drawer-title"
                className="text-[14px] font-semibold text-[#F0F2F5]"
              >
                Cascading Outage Simulator
              </h2>
              <p className="text-[11px] text-[#8E8E9E]">
                Dev/Demo fault injection mapped to PenPro architecture
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close simulator drawer"
            className="text-[#8E8E9E] hover:text-[#F0F2F5] p-1 rounded-[3px] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Presets List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {OUTAGE_PRESETS.map((preset) => {
            const isSelected = activePreset === preset.id;
            const isHealthy = preset.id === 'operational';

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`w-full text-left p-3 rounded-[4px] border transition-colors cursor-pointer ${
                  isSelected
                    ? isHealthy
                      ? 'bg-[#73BF69]/10 border-[#73BF69]/60'
                      : 'bg-[#FF9830]/10 border-[#FF9830]/60'
                    : 'bg-[#111217] border-[#2C3235] hover:border-[#3E454C]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {isHealthy ? (
                      <CheckCircle2 className="w-4 h-4 text-[#73BF69] shrink-0" />
                    ) : (
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-[#FF9830]' : 'text-[#8E8E9E]'
                        }`}
                      />
                    )}
                    <span className="text-[13px] font-semibold text-[#F0F2F5]">
                      {preset.label}
                    </span>
                  </div>
                  <span
                    className={`font-mono-tabular text-[10px] px-1.5 py-0.5 rounded-[3px] border ${
                      isHealthy
                        ? 'bg-[#73BF69]/12 border-[#73BF69]/40 text-[#73BF69]'
                        : 'bg-[#22262C] border-[#2C3235] text-[#CCCCDC]'
                    }`}
                  >
                    {preset.badge}
                  </span>
                </div>

                <p className="text-[11px] text-[#8E8E9E] mt-1.5">{preset.summary}</p>

                <ul className="mt-2 pt-2 border-t border-[#2C3235]/80 space-y-1">
                  {preset.cascadeSummary.map((line) => (
                    <li
                      key={line}
                      className="font-mono-tabular text-[10.5px] text-[#CCCCDC] flex items-center gap-1.5"
                    >
                      <span className="w-1 h-1 rounded-full bg-[#6E7180] shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        {/* Footer Reset */}
        <div className="px-4 py-3 border-t border-[#2C3235] bg-[#1A1D23] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectPreset('operational')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#22262C] hover:bg-[#2C3235] border border-[#2C3235] text-[12px] text-[#F0F2F5] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Operational
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-[4px] bg-[#5794F2] hover:bg-[#4A85E0] text-[#111217] text-[12px] font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
