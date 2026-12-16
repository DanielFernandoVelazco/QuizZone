'use client';

interface RetentionPoint {
  order: number;
  questionNumber: number;
  answeredCount: number;
  retentionPercent: number;
}

export function RetentionChart({ data }: { data: RetentionPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-low p-space-xl text-center">
        <span className="material-symbols-outlined text-5xl text-outline mb-3">
          show_chart
        </span>
        <p className="text-body-md text-on-surface-variant">
          Sin datos de retención aún.
        </p>
      </div>
    );
  }

  const W = 500;
  const H = 220;
  const PAD = { top: 30, right: 30, bottom: 40, left: 50 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const maxX = Math.max(data.length - 1, 1);
  const minY = Math.min(50, Math.min(...data.map((d) => d.retentionPercent)) * 0.8);
  const maxY = 100;

  const xScale = (i: number) => PAD.left + (i / maxX) * innerW;
  const yScale = (v: number) =>
    PAD.top + ((maxY - v) / (maxY - minY)) * innerH;

  const points = data
    .map((d, i) => `${xScale(i)},${yScale(d.retentionPercent)}`)
    .join(' ');

  const areaPoints = `${xScale(0)},${yScale(minY)} ${points} ${xScale(data.length - 1)},${yScale(minY)}`;

  const lastPoint = data[data.length - 1];

  return (
    <div className="rounded-xl bg-surface-container-low p-space-lg shadow-xl flex flex-col gap-space-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-tertiary text-xl">
            show_chart
          </span>
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
            Curva de Retención
          </h2>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm">
          {data.length} pasos
        </span>
      </div>

      <p className="text-body-sm text-body-sm text-on-surface-variant">
        Porcentaje de jugadores que llegan a cada pregunta.
      </p>

      <div className="w-full h-56">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="retentionArea" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#c0c1ff" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#c0c1ff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="retentionLine" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#c0c1ff" />
              <stop offset="100%" stopColor="#ffb95f" />
            </linearGradient>
          </defs>

          {/* Gridlines horizontal */}
          {[100, 85, 70, 55, 50].map((v) => {
            if (v < minY || v > maxY) return null;
            return (
              <g key={v}>
                <line
                  x1={PAD.left}
                  x2={W - PAD.right}
                  y1={yScale(v)}
                  y2={yScale(v)}
                  stroke="rgb(var(--surface-container-highest))"
                  strokeDasharray={v === 50 ? '0' : '4 4'}
                  strokeWidth="1"
                />
                <text
                  x={PAD.left - 8}
                  y={yScale(v) + 3}
                  fill="rgb(var(--outline))"
                  fontSize="10"
                  textAnchor="end"
                >
                  {v}%
                </text>
              </g>
            );
          })}

          {/* Area */}
          <polygon points={areaPoints} fill="url(#retentionArea)" />

          {/* Line */}
          <polyline
            points={points}
            fill="none"
            stroke="url(#retentionLine)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points */}
          {data.map((d, i) => (
            <g key={d.order}>
              <circle
                cx={xScale(i)}
                cy={yScale(d.retentionPercent)}
                r="5"
                fill={i === data.length - 1 ? '#ffb95f' : '#c0c1ff'}
                stroke="rgb(var(--surface-container))"
                strokeWidth="2"
              />
              <text
                x={xScale(i)}
                y={H - PAD.bottom + 16}
                fill="rgb(var(--outline))"
                fontSize="10"
                textAnchor="middle"
              >
                Q{d.questionNumber}
              </text>
            </g>
          ))}

          {/* Last point callout */}
          <text
            x={xScale(data.length - 1)}
            y={yScale(lastPoint.retentionPercent) - 12}
            fill="#ffb95f"
            fontSize="11"
            fontWeight="700"
            textAnchor="middle"
          >
            {lastPoint.retentionPercent}% llegan
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-space-xs text-center bg-surface-container-high/60 p-space-sm rounded-xl">
        <div>
          <span className="font-caption text-caption text-outline block">
            Inicio
          </span>
          <span className="font-label-md text-label-md text-primary font-bold">
            {data[0]?.retentionPercent}%
          </span>
          <span className="font-caption text-caption text-on-surface-variant block">
            Q1
          </span>
        </div>
        <div>
          <span className="font-caption text-caption text-outline block">
            Punto medio
          </span>
          <span className="font-label-md text-label-md text-secondary font-bold">
            {data[Math.floor(data.length / 2)]?.retentionPercent}%
          </span>
          <span className="font-caption text-caption text-on-surface-variant block">
            Q{data[Math.floor(data.length / 2)]?.questionNumber}
          </span>
        </div>
        <div>
          <span className="font-caption text-caption text-outline block">
            Final
          </span>
          <span className="font-label-md text-label-md text-tertiary font-bold">
            {lastPoint.retentionPercent}%
          </span>
          <span className="font-caption text-caption text-on-surface-variant block">
            Q{lastPoint.questionNumber}
          </span>
        </div>
      </div>
    </div>
  );
}
