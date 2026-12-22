import type { ExerciseKind, ExerciseStatsPoint } from '../types';

interface VolumeChartProps {
  points: ExerciseStatsPoint[];
  kind: ExerciseKind;
}

/** Y-range padded around data so small differences stay visible. */
export function chartYRange(values: number[]): { yMin: number; yMax: number } {
  if (values.length === 0) return { yMin: 0, yMax: 1 };
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const span = rawMax - rawMin;
  const pad = span > 0 ? span * 0.25 : Math.max(rawMax * 0.15, 2);
  let yMin = Math.max(0, Math.floor(rawMin - pad));
  let yMax = Math.ceil(rawMax + pad);
  if (yMax <= yMin) yMax = yMin + 1;
  return { yMin, yMax };
}

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

function linePath(
  values: number[],
  xAt: (i: number) => number,
  yAt: (v: number) => number,
): string {
  return values
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`)
    .join(' ');
}

export function VolumeChart({ points, kind }: VolumeChartProps) {
  const width = 320;
  const height = 200;
  const padL = 36;
  const padR = 14;
  const padT = 28;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const splitSides = points.some((p) => (p.volumeLeft ?? 0) > 0 || (p.volumeRight ?? 0) > 0);
  const showUndivided = splitSides && points.some((p) => (p.volumeUndivided ?? 0) > 0);

  const targets = points.map((p) => p.targetVolume).filter((v): v is number => v != null);
  const yValues = [...targets];
  if (splitSides) {
    yValues.push(...points.map((p) => p.volumeLeft ?? 0), ...points.map((p) => p.volumeRight ?? 0));
    if (showUndivided) yValues.push(...points.map((p) => p.volumeUndivided ?? 0));
  } else {
    yValues.push(...points.map((p) => p.volume));
  }
  const { yMin, yMax } = chartYRange(yValues);
  const ySpan = yMax - yMin;
  const n = points.length;

  const xAt = (i: number) => {
    if (n <= 1) return padL + plotW / 2;
    return padL + (i / (n - 1)) * plotW;
  };
  const yAt = (v: number) => padT + plotH - ((v - yMin) / ySpan) * plotH;

  const leftPath = splitSides
    ? linePath(
        points.map((p) => p.volumeLeft ?? 0),
        xAt,
        yAt,
      )
    : '';
  const rightPath = splitSides
    ? linePath(
        points.map((p) => p.volumeRight ?? 0),
        xAt,
        yAt,
      )
    : '';
  const undividedPath = showUndivided
    ? linePath(
        points.map((p) => p.volumeUndivided ?? 0),
        xAt,
        yAt,
      )
    : '';
  const factPath = !splitSides
    ? linePath(
        points.map((p) => p.volume),
        xAt,
        yAt,
      )
    : '';

  const planPath = points
    .map((p, i) => {
      const tv = p.targetVolume;
      if (tv == null) return null;
      const prevMissing = i === 0 || points[i - 1]?.targetVolume == null;
      return `${prevMissing ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(tv).toFixed(1)}`;
    })
    .filter(Boolean)
    .join(' ');

  const ticks = [yMin, Math.round((yMin + yMax) / 2), yMax];
  const labelFmt = (v: number) => (kind === 'hold' ? String(v) : String(v));

  return (
    <div class="volume-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="План и факт по тренировкам">
        {ticks.map((t) => (
          <g key={t}>
            <line
              class="volume-chart__grid"
              x1={padL}
              y1={yAt(t)}
              x2={width - padR}
              y2={yAt(t)}
            />
            <text class="volume-chart__tick" x={padL - 6} y={yAt(t) + 3} text-anchor="end">
              {t}
            </text>
          </g>
        ))}

        {planPath && <path class="volume-chart__target-line" d={planPath} fill="none" />}
        {factPath && <path class="volume-chart__volume-line" d={factPath} fill="none" />}
        {leftPath && <path class="volume-chart__volume-line volume-chart__volume-line--left" d={leftPath} fill="none" />}
        {rightPath && (
          <path class="volume-chart__volume-line volume-chart__volume-line--right" d={rightPath} fill="none" />
        )}
        {undividedPath && (
          <path
            class="volume-chart__volume-line volume-chart__volume-line--undivided"
            d={undividedPath}
            fill="none"
          />
        )}

        {points.map((p, i) => {
          const planY = p.targetVolume != null ? yAt(p.targetVolume) : null;
          if (splitSides) {
            const leftY = yAt(p.volumeLeft ?? 0);
            const rightY = yAt(p.volumeRight ?? 0);
            return (
              <g key={p.sessionId}>
                {p.targetVolume != null && planY != null && (
                  <circle
                    class="volume-chart__dot volume-chart__dot--plan"
                    cx={xAt(i)}
                    cy={planY}
                    r={3}
                  />
                )}
                <circle
                  class={`volume-chart__dot volume-chart__dot--left${p.isDeload ? ' volume-chart__dot--deload' : ''}`}
                  cx={xAt(i)}
                  cy={leftY}
                  r={3.5}
                />
                <circle
                  class={`volume-chart__dot volume-chart__dot--right${p.isDeload ? ' volume-chart__dot--deload' : ''}`}
                  cx={xAt(i)}
                  cy={rightY}
                  r={3.5}
                />
                {showUndivided && (
                  <circle
                    class="volume-chart__dot volume-chart__dot--undivided"
                    cx={xAt(i)}
                    cy={yAt(p.volumeUndivided ?? 0)}
                    r={3}
                  />
                )}
                <text
                  class="volume-chart__value volume-chart__value--left"
                  x={xAt(i)}
                  y={leftY - 8}
                  text-anchor="middle"
                >
                  {labelFmt(p.volumeLeft ?? 0)}
                </text>
                <text
                  class="volume-chart__value volume-chart__value--right"
                  x={xAt(i)}
                  y={rightY + 12}
                  text-anchor="middle"
                >
                  {labelFmt(p.volumeRight ?? 0)}
                </text>
              </g>
            );
          }

          const factY = yAt(p.volume);
          const same = p.targetVolume != null && p.targetVolume === p.volume;
          return (
            <g key={p.sessionId}>
              {p.targetVolume != null && planY != null && (
                <>
                  <circle
                    class="volume-chart__dot volume-chart__dot--plan"
                    cx={xAt(i)}
                    cy={planY}
                    r={3}
                  />
                  {!same && (
                    <text
                      class="volume-chart__value volume-chart__value--plan"
                      x={xAt(i)}
                      y={planY - 8}
                      text-anchor="middle"
                    >
                      {labelFmt(p.targetVolume)}
                    </text>
                  )}
                </>
              )}
              <circle
                class={`volume-chart__dot${p.isDeload ? ' volume-chart__dot--deload' : ''}`}
                cx={xAt(i)}
                cy={factY}
                r={3.5}
              />
              <text class="volume-chart__value" x={xAt(i)} y={factY - 8} text-anchor="middle">
                {labelFmt(p.volume)}
              </text>
            </g>
          );
        })}

        {n > 0 && (
          <>
            <text
              class="volume-chart__xlabel"
              x={xAt(0)}
              y={height - 6}
              text-anchor={n === 1 ? 'middle' : 'start'}
            >
              {shortDate(points[0].performedAt)}
            </text>
            {n > 1 && (
              <text class="volume-chart__xlabel" x={xAt(n - 1)} y={height - 6} text-anchor="end">
                {shortDate(points[n - 1].performedAt)}
              </text>
            )}
          </>
        )}
      </svg>
      <div class="volume-chart__legend">
        {splitSides ? (
          <>
            <span class="volume-chart__legend-item volume-chart__legend-item--left">Л</span>
            <span class="volume-chart__legend-item volume-chart__legend-item--right">П</span>
            {showUndivided && (
              <span class="volume-chart__legend-item volume-chart__legend-item--undivided">
                неразделённо
              </span>
            )}
          </>
        ) : (
          <span class="volume-chart__legend-item volume-chart__legend-item--volume">Факт</span>
        )}
        <span class="volume-chart__legend-item volume-chart__legend-item--target">План</span>
      </div>
    </div>
  );
}
