import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { STATUS_META, type Incident } from '../services/statusService';
import { PanelChrome } from './PanelChrome';

interface IncidentTimelineProps {
  incidents: Incident[];
  showEmpty?: boolean;
}

function formatUtcTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-GB', {
    timeZone: 'Asia/Jakarta',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }) + ' WIB';
}

export function IncidentTimeline({ incidents, showEmpty = false }: IncidentTimelineProps) {
  const activeIncidents = incidents.filter((inc) => inc.active);
  const pastIncidents = incidents.filter((inc) => !inc.active);

  return (
    <div className="space-y-3">
      {/* Pinned Active Incidents */}
      {activeIncidents.length > 0 && (
        <PanelChrome
          title="Active Incidents"
          subtitle="Detected by probes, Blackwall and Materi sync"
          status={activeIncidents[0].severity}
          badge={`${activeIncidents.length} Active`}
          bodyClassName="p-4 space-y-4"
        >
          {activeIncidents.map((inc) => (
            <IncidentCard key={inc.id} incident={inc} />
          ))}
        </PanelChrome>
      )}

      {/* Past Incidents Feed */}
      {showEmpty && pastIncidents.length === 0 && (
        <PanelChrome title="Incident Timeline" badge="90-Day Log" bodyClassName="p-4">
          <p className="text-[12px] text-[#8E8E9E]">
            No past incidents in the stored history (probe outages, Blackwall lockdowns, failed Materi sync runs).
          </p>
        </PanelChrome>
      )}
      {pastIncidents.length > 0 && (
        <PanelChrome
          title="Incident Timeline"
          subtitle="Probe outages, Blackwall lockdowns and failed Materi sync runs"
          badge="90-Day Log"
          bodyClassName="p-4 space-y-5 divide-y divide-[#2C3235]"
        >
          {pastIncidents.map((inc, idx) => (
            <div key={inc.id} className={idx > 0 ? 'pt-5' : ''}>
              <IncidentCard incident={inc} />
            </div>
          ))}
        </PanelChrome>
      )}
    </div>
  );
}

function IncidentCard({ incident }: { incident: Incident }) {
  const meta = STATUS_META[incident.severity];

  return (
    <article className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`font-mono-tabular text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-[3px] border ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
            >
              {incident.active ? 'Active · ' : ''}
              {meta.label}
            </span>
            <span className="font-mono-tabular text-[11px] text-[#8E8E9E]">
              {incident.id}
            </span>
            <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[#8E8E9E]">
              <Clock className="w-3 h-3" />
              {incident.durationText}
            </span>
          </div>
          <h3 className="text-[14px] font-semibold text-[#F0F2F5] leading-snug">
            {incident.title}
          </h3>
        </div>

        <span className="font-mono-tabular text-[11px] text-[#8E8E9E] shrink-0">
          {formatUtcTimestamp(incident.startedAt)}
        </span>
      </div>

      {/* Affected Components */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] text-[#8E8E9E] mr-1">Affected:</span>
        {incident.affectedLabels.map((label) => (
          <span
            key={label}
            className="font-mono-tabular text-[11px] px-2 py-0.5 rounded-[3px] bg-[#111217] border border-[#2C3235] text-[#CCCCDC]"
          >
            {label}
          </span>
        ))}
      </div>

      {/* Updates Timeline */}
      <ol className="relative ml-2 border-l border-[#2C3235] pl-4 space-y-2.5">
        {incident.updates.map((upd, idx) => {
          const isResolved = upd.phase === 'Resolved';
          return (
            <li key={`${incident.id}-${idx}`} className="relative">
              <span className="absolute -left-[22px] top-1 w-2.5 h-2.5 rounded-full bg-[#181B1F] border border-[#2C3235] flex items-center justify-center">
                {isResolved ? (
                  <CheckCircle2 className="w-2.5 h-2.5 text-[#73BF69]" />
                ) : (
                  <AlertCircle
                    className="w-2 h-2"
                    style={{ color: meta.color }}
                  />
                )}
              </span>
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2.5">
                <span className="font-mono-tabular text-[11px] font-semibold text-[#F0F2F5] shrink-0">
                  {upd.phase}
                </span>
                <span className="font-mono-tabular text-[10px] text-[#8E8E9E] shrink-0">
                  {formatUtcTimestamp(upd.timestamp)}
                </span>
              </div>
              <p className="text-[12px] text-[#CCCCDC] mt-0.5 leading-relaxed">
                {upd.message}
              </p>
            </li>
          );
        })}
      </ol>
    </article>
  );
}
