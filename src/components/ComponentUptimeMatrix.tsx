import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import {
  STATUS_META,
  getGroupWorstStatus,
  type DailyUptimeEntry,
  type ServiceComponent,
  type ServiceGroup,
} from '../services/statusService';
import { PanelChrome } from './PanelChrome';

interface ComponentUptimeMatrixProps {
  groups: ServiceGroup[];
}

interface TooltipState {
  componentId: string;
  entry: DailyUptimeEntry;
  index: number;
}

export function ComponentUptimeMatrix({ groups }: ComponentUptimeMatrixProps) {
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [hoveredBar, setHoveredBar] = useState<TooltipState | null>(null);

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  return (
    <PanelChrome
      title="Component Uptime Matrix"
      subtitle="90-day daily availability across PenPro architecture groups"
      badge="16 Services"
      rightSlot={
        <div className="hidden sm:flex items-center gap-3 text-[11px] text-[#8E8E9E]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-[1px] bg-[#73BF69]" /> Operational
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-[1px] bg-[#FADE2A]" /> Degraded
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-[1px] bg-[#FF9830]" /> Partial
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-[1px] bg-[#F2495C]" /> Major
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-[1px] bg-[#5794F2]" /> Maint
          </span>
        </div>
      }
      bodyClassName="divide-y divide-[#2C3235]"
    >
      {groups.map((group) => {
        const isCollapsed = !!collapsedGroups[group.id];
        const groupStatus = getGroupWorstStatus(group);
        const groupMeta = STATUS_META[groupStatus];
        const okCount = group.components.filter((c) => c.status === 'operational').length;

        return (
          <div key={group.id} className="bg-[#181B1F]">
            {/* Collapsible Group Header */}
            <button
              type="button"
              onClick={() => toggleGroup(group.id)}
              aria-expanded={!isCollapsed}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#1E2228] transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {isCollapsed ? (
                  <ChevronRight className="w-4 h-4 text-[#8E8E9E] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#8E8E9E] shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[13px] font-semibold text-[#F0F2F5]">
                      {group.name}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#8E8E9E]">
                      ({okCount}/{group.components.length})
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8E8E9E] truncate hidden sm:block">
                    {group.description}
                  </p>
                </div>
              </div>

              <span
                className={`font-mono-tabular text-[11px] font-medium px-2 py-0.5 rounded-[4px] border shrink-0 ${groupMeta.bgClass} ${groupMeta.borderClass} ${groupMeta.textClass}`}
              >
                {groupMeta.label}
              </span>
            </button>

            {/* Components inside group */}
            {!isCollapsed && (
              <div className="border-t border-[#2C3235]/80 divide-y divide-[#2C3235]/60 bg-[#14161B]">
                {group.components.map((comp) => (
                  <ComponentRow
                    key={comp.id}
                    component={comp}
                    hoveredBar={
                      hoveredBar?.componentId === comp.id ? hoveredBar : null
                    }
                    onHoverBar={(entry, index) =>
                      setHoveredBar({ componentId: comp.id, entry, index })
                    }
                    onLeaveBar={() => setHoveredBar(null)}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </PanelChrome>
  );
}

interface ComponentRowProps {
  component: ServiceComponent;
  hoveredBar: TooltipState | null;
  onHoverBar: (entry: DailyUptimeEntry, index: number) => void;
  onLeaveBar: () => void;
}

function ComponentRow({
  component,
  hoveredBar,
  onHoverBar,
  onLeaveBar,
}: ComponentRowProps) {
  const meta = STATUS_META[component.status];

  return (
    <div className="px-4 sm:px-6 py-3 hover:bg-[#191C22] transition-colors">
      {/* Top Line: Name, Code Ref, Status & Latency */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
        <div className="flex items-start sm:items-center gap-2.5 flex-wrap min-w-0">
          <span className="relative flex h-2.5 w-2.5 shrink-0 mt-1 sm:mt-0">
            {component.status !== 'operational' && (
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                style={{ backgroundColor: meta.color }}
              />
            )}
            <span
              className="relative inline-flex rounded-full h-2.5 w-2.5"
              style={{ backgroundColor: meta.color }}
            />
          </span>

          <span className="text-[13px] font-medium text-[#F0F2F5]">
            {component.name}
          </span>

          <code className="font-mono-tabular text-[11px] px-1.5 py-0.5 rounded-[3px] bg-[#1D2026] border border-[#2C3235] text-[#8E8E9E]">
            {component.codeRef}
          </code>

          {component.statusNote && (
            <span
              className="text-[11px] px-2 py-0.5 rounded-[3px] border"
              style={{
                color: component.status === 'operational' ? '#73BF69' : meta.color,
                borderColor:
                  component.status === 'operational'
                    ? '#73BF6944'
                    : `${meta.color}44`,
                backgroundColor:
                  component.status === 'operational'
                    ? '#73BF6914'
                    : `${meta.color}14`,
              }}
            >
              {component.statusNote}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0 pl-5 md:pl-0">
          <span className="font-mono-tabular text-[11px] text-[#8E8E9E]">
            {component.httpCode}
          </span>
          <span className="font-mono-tabular text-[12px] text-[#CCCCDC] min-w-[54px] text-right">
            {component.latencyMs == null ? '—' : `${component.latencyMs} ms`}
          </span>
          <span
            className="font-mono-tabular text-[11px] font-semibold min-w-[66px] text-right"
            style={{ color: meta.color }}
          >
            {meta.shortLabel}
          </span>
        </div>
      </div>

      {/* 90-Day Daily Uptime Bar */}
      <div className="relative pl-5">
        <div
          className="grid gap-[2px] items-end h-6"
          style={{ gridTemplateColumns: 'repeat(90, minmax(0, 1fr))' }}
          onMouseLeave={onLeaveBar}
        >
          {component.history90d.map((day, idx) => {
            const barMeta = STATUS_META[day.status];
            const barColor = day.hasData ? barMeta.color : '#2C3235';
            const isHovered = hoveredBar?.index === idx;
            return (
              <button
                key={day.date}
                type="button"
                aria-label={`${component.name} ${day.date}: ${day.hasData ? `${day.uptimePct}% uptime` : 'no data'}`}
                onMouseEnter={() => onHoverBar(day, idx)}
                onFocus={() => onHoverBar(day, idx)}
                onBlur={onLeaveBar}
                className={`h-6 w-full rounded-[1px] transition-transform cursor-pointer focus:outline-none ${
                  isHovered ? 'scale-y-115 brightness-125 ring-1 ring-[#F0F2F5]/60' : 'hover:brightness-125'
                }`}
                style={{
                  backgroundColor: barColor,
                  opacity: day.hasData && day.status === 'operational' ? 0.85 : 1,
                }}
              />
            );
          })}
        </div>

        {/* Floating Grafana Dark Tooltip */}
        {hoveredBar && (
          <div
            className="absolute z-20 bottom-8 pointer-events-none w-64 bg-[#181B1F] border border-[#383F45] rounded-[4px] p-2.5 shadow-xl"
            style={{
              left:
                hoveredBar.index < 18
                  ? '1.25rem'
                  : hoveredBar.index > 71
                    ? 'auto'
                    : `calc(${(hoveredBar.index / 89) * 100}% - 120px)`,
              right: hoveredBar.index > 71 ? '0' : 'auto',
            }}
          >
            <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[#2C3235]">
              <span className="font-mono-tabular text-[11px] font-semibold text-[#F0F2F5]">
                {hoveredBar.entry.date}
              </span>
              <span
                className="font-mono-tabular text-[10px] font-semibold px-1.5 py-0.5 rounded-[3px]"
                style={{
                  color: hoveredBar.entry.hasData ? STATUS_META[hoveredBar.entry.status].color : '#8E8E9E',
                  backgroundColor: `${hoveredBar.entry.hasData ? STATUS_META[hoveredBar.entry.status].color : '#8E8E9E'}1F`,
                }}
              >
                {hoveredBar.entry.hasData ? STATUS_META[hoveredBar.entry.status].label : 'No data'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#8E8E9E]">Uptime</span>
              <span className="font-mono-tabular text-[#F0F2F5] font-medium">
                {hoveredBar.entry.uptimePct == null ? '—' : `${hoveredBar.entry.uptimePct.toFixed(2)}%`}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] mt-0.5">
              <span className="text-[#8E8E9E]">Downtime</span>
              <span className="font-mono-tabular text-[#CCCCDC]">
                {hoveredBar.entry.downtimeMinutes == null ? '—' : `≈${hoveredBar.entry.downtimeMinutes}m`}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] mt-0.5">
              <span className="text-[#8E8E9E]">Checks stored</span>
              <span className="font-mono-tabular text-[#CCCCDC]">{hoveredBar.entry.samples}</span>
            </div>
            {hoveredBar.entry.incidentTitle && (
              <div className="mt-1.5 pt-1.5 border-t border-[#2C3235] text-[11px] text-[#CCCCDC] leading-snug">
                <span className="text-[#8E8E9E]">Incident: </span>
                {hoveredBar.entry.incidentTitle}
              </div>
            )}
          </div>
        )}

        {/* Footer 90d SLA Labels */}
        <div className="flex items-center justify-between text-[10px] text-[#8E8E9E] mt-1 font-mono-tabular">
          <span>90 days ago</span>
          <span className="text-[#CCCCDC]">
            {component.sla90d == null ? 'no history yet' : `${component.sla90d.toFixed(2)}% uptime`}
          </span>
          <span>Today</span>
        </div>
      </div>
    </div>
  );
}
