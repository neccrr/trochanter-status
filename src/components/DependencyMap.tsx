import { useMemo, useState } from 'react';
import {
  STATUS_META,
  type ServiceComponent,
  type ServiceGroup,
  type ServiceStatus,
} from '../services/statusService';
import { PanelChrome } from './PanelChrome';

interface DependencyMapProps {
  groups: ServiceGroup[];
}

interface TopoNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  componentIds: string[];
}

interface TopoEdge {
  from: string;
  to: string;
  label?: string;
  soft?: boolean; // e.g., cached fallback where downstream stays operational
}

const NODES: TopoNode[] = [
  // Column 1: Core Infrastructure & External
  {
    id: 'supabase',
    label: 'Supabase RPC',
    sublabel: 'supabase.ts',
    x: 16,
    y: 20,
    w: 128,
    h: 46,
    componentIds: ['supabase-rpc'],
  },
  {
    id: 'blackwall',
    label: 'Blackwall API',
    sublabel: '_blackwall.js',
    x: 16,
    y: 92,
    w: 128,
    h: 46,
    componentIds: ['blackwall-guard'],
  },
  {
    id: 'gdrive',
    label: 'Google Drive',
    sublabel: 'External v3 API',
    x: 16,
    y: 164,
    w: 128,
    h: 46,
    componentIds: ['google-drive-upstream'],
  },
  {
    id: 'aichat',
    label: 'AI Edge Fn',
    sublabel: 'functions/ai-chat',
    x: 16,
    y: 236,
    w: 128,
    h: 46,
    componentIds: ['ai-chat-edge'],
  },

  // Column 2: Session & Sync Middleware
  {
    id: 'shell',
    label: 'App Shell & Auth',
    sublabel: 'AuthContext.tsx',
    x: 208,
    y: 56,
    w: 136,
    h: 48,
    componentIds: ['web-app-shell'],
  },
  {
    id: 'materisync',
    label: 'materi-sync',
    sublabel: 'Edge Function',
    x: 208,
    y: 164,
    w: 136,
    h: 46,
    componentIds: ['materi-sync-edge'],
  },

  // Column 3: Student & Admin Features
  {
    id: 'practice',
    label: 'Practice & Attempt',
    sublabel: 'Practice.tsx / attempt.ts',
    x: 406,
    y: 16,
    w: 146,
    h: 44,
    componentIds: ['practice-attempt'],
  },
  {
    id: 'usermanager',
    label: 'User Manager',
    sublabel: 'UserManager.tsx',
    x: 406,
    y: 74,
    w: 146,
    h: 44,
    componentIds: ['user-manager'],
  },
  {
    id: 'materials',
    label: 'Materials Catalog',
    sublabel: 'Cached materials.ts',
    x: 406,
    y: 132,
    w: 146,
    h: 44,
    componentIds: ['materials-catalog', 'course-scroll', 'schedule-calendar'],
  },
  {
    id: 'admin',
    label: 'Admin Sync Trigger',
    sublabel: 'Admin.tsx / docsImport',
    x: 406,
    y: 190,
    w: 146,
    h: 44,
    componentIds: ['admin-dashboard', 'docs-import'],
  },
  {
    id: 'labs',
    label: 'Labs, Skills & Histo',
    sublabel: 'VirtualLab / Atlas / AI',
    x: 406,
    y: 248,
    w: 146,
    h: 44,
    componentIds: ['virtual-lab-atlas', 'skills-lab', 'histology-atlas'],
  },
];

const EDGES: TopoEdge[] = [
  { from: 'supabase', to: 'shell' },
  { from: 'blackwall', to: 'shell' },
  { from: 'supabase', to: 'practice' },
  { from: 'supabase', to: 'usermanager' },
  { from: 'shell', to: 'materials' },
  { from: 'gdrive', to: 'materisync' },
  { from: 'materisync', to: 'admin' },
  { from: 'materisync', to: 'materials', soft: true },
  { from: 'aichat', to: 'labs', soft: true },
];

export function DependencyMap({ groups }: DependencyMapProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('supabase');

  const componentMap = useMemo(() => {
    const map = new Map<string, ServiceComponent>();
    for (const g of groups) {
      for (const c of g.components) {
        map.set(c.id, c);
      }
    }
    return map;
  }, [groups]);

  const getNodeStatus = (node: TopoNode): ServiceStatus => {
    let worst: ServiceStatus = 'operational';
    for (const cid of node.componentIds) {
      const comp = componentMap.get(cid);
      if (
        comp &&
        STATUS_META[comp.status].severityOrder > STATUS_META[worst].severityOrder
      ) {
        worst = comp.status;
      }
    }
    return worst;
  };

  const selectedNode = NODES.find((n) => n.id === selectedNodeId) ?? NODES[0];
  const selectedStatus = getNodeStatus(selectedNode);
  const selectedComponents = selectedNode.componentIds
    .map((id) => componentMap.get(id))
    .filter((c): c is ServiceComponent => Boolean(c));

  const nodeLookup = useMemo(() => {
    const m = new Map<string, TopoNode>();
    for (const n of NODES) m.set(n.id, n);
    return m;
  }, []);

  return (
    <PanelChrome
      title="Interactive Dependency Map"
      subtitle="Live topology & cascading failure path across penpro-app"
      badge="Topology"
      bodyClassName="p-3 flex flex-col justify-between gap-2.5 h-full"
    >
      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 568 308"
          className="w-full h-auto min-w-[460px] select-none"
          role="img"
          aria-label="PenPro architecture dependency map"
        >
          <defs>
            <marker
              id="arrow-ok"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 8 5 L 0 9 z" fill="#4B5563" />
            </marker>
            <marker
              id="arrow-alert"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 8 5 L 0 9 z" fill="#FF9830" />
            </marker>
          </defs>

          {/* Column Headers */}
          <text
            x="16"
            y="11"
            fill="#6E7180"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
          >
            PLATFORM & UPSTREAM
          </text>
          <text
            x="208"
            y="11"
            fill="#6E7180"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
          >
            CORE & SYNC
          </text>
          <text
            x="406"
            y="11"
            fill="#6E7180"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
          >
            STUDENT & ADMIN
          </text>

          {/* Edges */}
          {EDGES.map((edge) => {
            const fromNode = nodeLookup.get(edge.from)!;
            const toNode = nodeLookup.get(edge.to)!;
            const fromStatus = getNodeStatus(fromNode);
            const toStatus = getNodeStatus(toNode);

            const isImpacted =
              fromStatus !== 'operational' &&
              (toStatus !== 'operational' || !edge.soft);
            const isHighlighted =
              selectedNodeId === edge.from || selectedNodeId === edge.to;

            const x1 = fromNode.x + fromNode.w;
            const y1 = fromNode.y + fromNode.h / 2;
            const x2 = toNode.x;
            const y2 = toNode.y + toNode.h / 2;
            const cx = (x1 + x2) / 2;

            const strokeColor = isImpacted
              ? STATUS_META[fromStatus].color
              : isHighlighted
                ? '#5794F2'
                : '#363C44';

            return (
              <path
                key={`${edge.from}->${edge.to}`}
                d={`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke={strokeColor}
                strokeWidth={isImpacted || isHighlighted ? 2 : 1.3}
                strokeDasharray={edge.soft || isImpacted ? '4 3' : undefined}
                markerEnd={isImpacted ? 'url(#arrow-alert)' : 'url(#arrow-ok)'}
                opacity={isImpacted || isHighlighted ? 0.95 : 0.75}
              />
            );
          })}

          {/* Nodes */}
          {NODES.map((node) => {
            const status = getNodeStatus(node);
            const meta = STATUS_META[status];
            const isSelected = selectedNodeId === node.id;
            const isHealthy = status === 'operational';

            return (
              <g
                key={node.id}
                onClick={() => setSelectedNodeId(node.id)}
                onMouseEnter={() => setSelectedNodeId(node.id)}
                className="cursor-pointer"
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx={4}
                  fill={isSelected ? '#21262E' : '#14171C'}
                  stroke={isSelected ? '#5794F2' : isHealthy ? '#2C3235' : meta.color}
                  strokeWidth={isSelected || !isHealthy ? 1.5 : 1}
                />
                {/* Left status bar */}
                <rect
                  x={node.x}
                  y={node.y}
                  width={3}
                  height={node.h}
                  rx={1.5}
                  fill={meta.color}
                />
                {/* Status dot */}
                <circle
                  cx={node.x + node.w - 11}
                  cy={node.y + 13}
                  r={3.5}
                  fill={meta.color}
                />
                <text
                  x={node.x + 10}
                  y={node.y + 18}
                  fill="#F0F2F5"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x={node.x + 10}
                  y={node.y + 33}
                  fill="#8E8E9E"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Node Inspector */}
      <div className="bg-[#111217] border border-[#2C3235] rounded-[4px] px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: STATUS_META[selectedStatus].color }}
            />
            <span className="text-[12px] font-semibold text-[#F0F2F5]">
              {selectedNode.label}
            </span>
            <span
              className="font-mono-tabular text-[10px] font-semibold"
              style={{ color: STATUS_META[selectedStatus].color }}
            >
              {STATUS_META[selectedStatus].label}
            </span>
          </div>
          <p className="text-[11px] text-[#8E8E9E] truncate mt-0.5">
            {selectedComponents.map((c) => c.statusNote || c.name).join(' · ')}
          </p>
        </div>
        <div className="font-mono-tabular text-[11px] text-[#CCCCDC] shrink-0">
          {selectedComponents[0]
            ? selectedComponents[0].latencyMs == null
              ? '503 ERR'
              : `${selectedComponents[0].latencyMs} ms`
            : '—'}
        </div>
      </div>
    </PanelChrome>
  );
}
