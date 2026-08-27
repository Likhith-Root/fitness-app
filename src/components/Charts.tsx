type Slice = {
  label: string;
  value: number;
};

function polar(cx: number, cy: number, r: number, angle: number): [number, number] {
  const rad = ((angle - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx: number, cy: number, r: number, start: number, end: number): string {
  const [x1, y1] = polar(cx, cy, r, start);
  const [x2, y2] = polar(cx, cy, r, end);
  const large = end - start > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
}

export function PieChart({ slices, title }: { slices: Slice[]; title: string }) {
  const total = slices.reduce((sum, slice) => sum + Math.max(slice.value, 0), 0);
  if (total <= 0) {
    return (
      <figure className="m-0 flex flex-col items-center gap-2">
        <figcaption className="text-sm font-semibold text-foreground">{title}</figcaption>
        <p className="m-0">No data</p>
      </figure>
    );
  }

  let cursor = 0;
  const colors = ["#FF6A1A", "#04C7DD", "#A3F900", "#9b9ba3"];

  return (
    <figure className="m-0 flex flex-col items-center gap-2">
      <figcaption className="text-sm font-semibold text-foreground">{title}</figcaption>
      <svg viewBox="0 0 160 160" width="160" height="160" role="img" aria-label={title}>
        {slices.map((slice, index) => {
          const value = Math.max(slice.value, 0);
          const sweep = (value / total) * 360;
          const start = cursor;
          const end = cursor + sweep;
          cursor = end;
          if (sweep <= 0) {
            return null;
          }
          if (sweep >= 360) {
            return <circle key={slice.label} cx="80" cy="80" r="70" fill={colors[index % colors.length]} />;
          }
          return (
            <path
              key={slice.label}
              d={arcPath(80, 80, 70, start, end)}
              fill={colors[index % colors.length]}
            />
          );
        })}
      </svg>
      <ul className="w-full max-w-[220px]">
        {slices.map((slice, index) => (
          <li key={slice.label} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: colors[index % colors.length] }}
              aria-hidden="true"
            />
            <span className="flex-1 text-muted-foreground">{slice.label}</span>
            <span className="font-medium text-foreground">
              {Math.round((Math.max(slice.value, 0) / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function LineChart({
  title,
  points,
  series,
}: {
  title: string;
  points: Array<{ date: string; [key: string]: string | number }>;
  series: Array<{ key: string; label: string }>;
}) {
  if (points.length === 0) {
    return (
      <figure className="m-0 flex flex-col gap-2">
        <figcaption className="text-sm font-semibold text-foreground">{title}</figcaption>
        <p className="m-0">No data</p>
      </figure>
    );
  }

  const width = 320;
  const height = 160;
  const pad = 24;
  const keys = series.map((item) => item.key);
  const values = points.flatMap((point) => keys.map((key) => Number(point[key] ?? 0)));
  const max = Math.max(...values, 1);
  const min = 0;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  function xy(index: number, value: number): [number, number] {
    const x = pad + (points.length === 1 ? innerW / 2 : (index / (points.length - 1)) * innerW);
    const y = pad + innerH - ((value - min) / (max - min)) * innerH;
    return [x, y];
  }

  const strokes = ["#FF6A1A", "#04C7DD", "#A3F900", "#9b9ba3"];

  return (
    <figure className="m-0 flex flex-col gap-2">
      <figcaption className="text-sm font-semibold text-foreground">{title}</figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="160" role="img" aria-label={title}>
        {series.map((item, seriesIndex) => {
          const d = points
            .map((point, index) => {
              const [x, y] = xy(index, Number(point[item.key] ?? 0));
              return `${index === 0 ? "M" : "L"} ${x} ${y}`;
            })
            .join(" ");
          return (
            <path
              key={item.key}
              d={d}
              fill="none"
              stroke={strokes[seriesIndex % strokes.length]}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
      </svg>
      <ul className="flex-row flex-wrap gap-x-4">
        {series.map((item, index) => (
          <li key={item.key} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: strokes[index % strokes.length] }}
              aria-hidden="true"
            />
            <span className="text-muted-foreground">{item.label}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
