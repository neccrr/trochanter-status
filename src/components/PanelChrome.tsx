import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import { STATUS_META, type ServiceStatus } from '../services/statusService';

interface PanelChromeProps {
  title: string;
  subtitle?: string;
  status?: ServiceStatus;
  badge?: string;
  rightSlot?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function PanelChrome({
  title,
  subtitle,
  status,
  badge,
  rightSlot,
  children,
  className = '',
  bodyClassName = 'p-4',
}: PanelChromeProps) {
  const statusMeta = status ? STATUS_META[status] : null;

  return (
    <section
      className={`bg-[#181B1F] border border-[#2C3235] rounded-[4px] flex flex-col ${className}`}
    >
      <header className="px-3.5 py-2.5 border-b border-[#2C3235] flex items-center justify-between gap-3 bg-[#1A1D23]/70">
        <div className="flex items-center gap-2 min-w-0">
          {statusMeta && (
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: statusMeta.color }}
              aria-label={statusMeta.label}
            />
          )}
          <h2 className="text-[13px] font-semibold text-[#F0F2F5] tracking-tight truncate">
            {title}
          </h2>
          {badge && (
            <span className="font-mono-tabular text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-[3px] bg-[#22262C] border border-[#2C3235] text-[#8E8E9E] shrink-0">
              {badge}
            </span>
          )}
          {subtitle && (
            <span
              className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#8E8E9E] truncate"
              title={subtitle}
            >
              <Info className="w-3 h-3 shrink-0 text-[#6E7180]" />
              <span className="truncate">{subtitle}</span>
            </span>
          )}
        </div>
        {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
      </header>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
