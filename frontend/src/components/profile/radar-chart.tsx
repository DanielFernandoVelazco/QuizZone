'use client';

interface Category {
  categoryName: string;
  categorySlug: string;
  accuracy: number;
  masteryLevel: string;
}

export function RadarChart({ categories }: { categories: Category[] }) {
  if (categories.length === 0) {
    return (
      <div className="w-full h-56 flex items-center justify-center text-outline text-body-sm">
        Aún no has jugado ningún quiz
      </div>
    );
  }

  // Limitar a máximo 6 ejes
  const points = categories.slice(0, 6);
  const count = points.length;
  const cx = 100;
  const cy = 100;
  const maxRadius = 85;
  const minRadius = 25;

  const angleStep = (Math.PI * 2) / count;
  const angleOffset = -Math.PI / 2;

  const polarToCartesian = (radius: number, angle: number) => ({
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  });

  // Calcular puntos del polígono del usuario
  const userPoints = points
    .map((p, i) => {
      const angle = angleOffset + i * angleStep;
      const r = minRadius + ((p.accuracy / 100) * (maxRadius - minRadius));
      return polarToCartesian(r, angle);
    })
    .map((pt) => `${pt.x},${pt.y}`)
    .join(' ');

  // Grid (3 anillos)
  const rings = [0.33, 0.66, 1].map((scale) => {
    const pts = points
      .map((_, i) => {
        const angle = angleOffset + i * angleStep;
        const r = minRadius + scale * (maxRadius - minRadius);
        return polarToCartesian(r, angle);
      })
      .map((pt) => `${pt.x},${pt.y}`)
      .join(' ');
    return pts;
  });

  return (
    <div className="relative w-full h-56 flex items-center justify-center my-space-xs">
      <svg
        className="w-full h-full max-h-52 overflow-visible"
        viewBox="0 0 200 200"
      >
        {/* Grid polygons */}
        {rings.map((pts, i) => (
          <polygon
            key={i}
            points={pts}
            fill="none"
            className="text-surface-container-highest"
            stroke="currentColor"
            strokeWidth="1"
          />
        ))}

        {/* Axes */}
        {points.map((_, i) => {
          const angle = angleOffset + i * angleStep;
          const end = polarToCartesian(maxRadius, angle);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              className="text-surface-container-highest"
              stroke="currentColor"
              strokeWidth="1"
            />
          );
        })}

        {/* User polygon */}
        <polygon
          points={userPoints}
          fill="rgba(192, 193, 255, 0.25)"
          stroke="#c0c1ff"
          strokeWidth="2.5"
          className="filter drop-shadow-[0_0_8px_rgba(192,193,255,0.8)]"
        />

        {/* Vertices */}
        {points.map((p, i) => {
          const angle = angleOffset + i * angleStep;
          const r = minRadius + ((p.accuracy / 100) * (maxRadius - minRadius));
          const pt = polarToCartesian(r, angle);
          return (
            <circle
              key={i}
              cx={pt.x}
              cy={pt.y}
              r={3.5}
              fill={p.accuracy >= 80 ? '#c0c1ff' : '#ffb95f'}
            />
          );
        })}
      </svg>

      {/* Labels (posicionados encima del SVG) */}
      {points.map((p, i) => {
        const angle = angleOffset + i * angleStep;
        const end = polarToCartesian(maxRadius + 15, angle);
        return (
          <span
            key={p.categorySlug}
            className="absolute font-caption text-caption text-primary font-bold text-center pointer-events-none whitespace-nowrap"
            style={{
              left: `${(end.x / 200) * 100}%`,
              top: `${(end.y / 200) * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {p.categoryName.split(' ')[0]} ({p.accuracy.toFixed(0)}%)
          </span>
        );
      })}
    </div>
  );
}
