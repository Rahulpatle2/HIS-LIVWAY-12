import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import type { FluidBalance, VitalSeriesPoint } from '../types/clinical';

interface SparklineCardProps {
  id: string;
  label: string;
  value: string;
  unit: string;
  prevLabel: string;
  badgeText: string;
  badgeTone: 'warning' | 'success' | 'neutral';
  trend: 'up' | 'down' | 'flat';
  strokeColor: string;
  values: number[];
  secondaryValues?: number[];
  minOverride?: number;
  maxOverride?: number;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export function VitalSparklineCard({
  id,
  label,
  value,
  unit,
  prevLabel,
  badgeText,
  badgeTone,
  trend,
  strokeColor,
  values,
  secondaryValues,
  minOverride,
  maxOverride,
}: SparklineCardProps) {
  const width = 140;
  const height = 40;
  const padX = 4;
  const padTop = 7;
  const padBottom = 8;

  const allVals = secondaryValues ? [...values, ...secondaryValues] : values;
  const rawMin = minOverride ?? Math.min(...allVals);
  const rawMax = maxOverride ?? Math.max(...allVals);
  const span = Math.max(rawMax - rawMin, 1);

  const mapPoints = (arr: number[]) =>
    arr.map((v, idx) => {
      const x =
        arr.length === 1
          ? width / 2
          : padX + (idx / (arr.length - 1)) * (width - padX * 2);
      const norm = (v - rawMin) / span;
      const y = height - padBottom - norm * (height - padTop - padBottom);
      return { x, y };
    });

  const primaryPoints = mapPoints(values);
  const linePath = buildSmoothPath(primaryPoints);
  const areaPath =
    primaryPoints.length > 0
      ? `${linePath} L ${primaryPoints[primaryPoints.length - 1].x.toFixed(1)} 38 L ${primaryPoints[0].x.toFixed(1)} 38 Z`
      : '';

  const secondaryPath = secondaryValues ? buildSmoothPath(mapPoints(secondaryValues)) : null;
  const lastPt = primaryPoints[primaryPoints.length - 1];

  const cardBorder =
    badgeTone === 'warning' ? 'border-warning/45' : 'border-light-outline-variant/80';
  const labelColor =
    badgeTone === 'warning' ? 'text-on-warning-container' : 'text-light-on-surface-variant';
  const valueColor =
    badgeTone === 'warning' ? 'text-on-warning-container' : 'text-light-on-surface';
  const badgeClasses =
    badgeTone === 'warning'
      ? 'bg-warning-container text-on-warning-container'
      : badgeTone === 'success'
        ? 'bg-success-container text-on-success-container'
        : 'bg-light-secondary-container/70 text-light-on-secondary-container';

  const TrendIcon =
    trend === 'down' ? TrendingDown : trend === 'up' ? TrendingUp : Minus;

  return (
    <div
      className={`bg-light-surface-container-lowest/95 border ${cardBorder} rounded-md p-3 shadow-sm flex flex-col justify-between gap-2 min-w-0`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className={`text-[12px] font-semibold ${labelColor}`}>{label}</span>
        <span
          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${badgeClasses}`}
        >
          {label !== 'Resp rate' && <TrendIcon className="w-3 h-3 shrink-0" aria-hidden="true" />}
          <span>{badgeText}</span>
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-1 min-w-0">
        <span className={`font-mono text-[18px] leading-tight font-semibold tabular-nums whitespace-nowrap ${valueColor}`}>
          {value}
          {unit && (
            <span className="text-[12px] font-normal text-light-on-surface-variant ml-0.5">
              {unit}
            </span>
          )}
        </span>
        <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums truncate">
          {prevLabel}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-10 overflow-visible"
        role="img"
        aria-label={`${label} trend: ${values.join(', ')}`}
      >
        <defs>
          <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.26" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <line
          x1="0"
          y1="21"
          x2={width}
          y2="21"
          stroke="#BECABC"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <path d={areaPath} fill={`url(#grad-${id})`} />
        <path
          d={linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.25"
          strokeLinecap="round"
        />
        {secondaryPath && (
          <path
            d={secondaryPath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeDasharray="4 2"
            opacity="0.65"
          />
        )}
        {primaryPoints.slice(1, -1).map((pt, i) => (
          <circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r="2.2"
            fill={strokeColor}
            opacity={0.55 + i * 0.1}
          />
        ))}
        {lastPt && (
          <>
            <circle cx={lastPt.x} cy={lastPt.y} r="5" fill={strokeColor} opacity="0.2" />
            <circle
              cx={lastPt.x}
              cy={lastPt.y}
              r="3"
              fill={strokeColor}
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          </>
        )}
      </svg>
    </div>
  );
}

export function buildVitalCards(history: VitalSeriesPoint[]) {
  const latest = history[history.length - 1];
  const prev = history[history.length - 2] ?? latest;

  const isTempHigh = latest.temp >= 99.5;
  const isPulseHigh = latest.pulse >= 100;
  const isSpo2Low = latest.spo2 < 95;
  const isRrHigh = latest.rr > 20;

  return {
    temp: {
      value: latest.temp.toFixed(1),
      prev: `prev ${prev.temp.toFixed(1)}`,
      badgeText: isTempHigh ? 'High' : 'Normal',
      badgeTone: (isTempHigh ? 'warning' : 'success') as 'warning' | 'success',
      trend: (latest.temp < prev.temp ? 'down' : latest.temp > prev.temp ? 'up' : 'flat') as
        | 'down'
        | 'up'
        | 'flat',
      strokeColor: isTempHigh ? '#B45309' : '#15803D',
    },
    pulse: {
      value: String(latest.pulse),
      prev: `prev ${prev.pulse}`,
      badgeText: isPulseHigh ? 'Elevated' : latest.pulse < prev.pulse ? 'Settling' : 'Normal',
      badgeTone: (isPulseHigh ? 'warning' : 'success') as 'warning' | 'success',
      trend: (latest.pulse < prev.pulse ? 'down' : latest.pulse > prev.pulse ? 'up' : 'flat') as
        | 'down'
        | 'up'
        | 'flat',
      strokeColor: isPulseHigh ? '#B45309' : '#00652C',
    },
    bp: {
      value: `${latest.bpSys}/${latest.bpDia}`,
      badgeText: latest.bpSys >= 140 ? 'Elevated' : 'Stable',
      badgeTone: (latest.bpSys >= 140 ? 'warning' : 'neutral') as 'warning' | 'neutral',
      trend: 'flat' as const,
      strokeColor: latest.bpSys >= 140 ? '#B45309' : '#436648',
    },
    spo2: {
      value: String(latest.spo2),
      prev: `prev ${prev.spo2}`,
      badgeText: isSpo2Low ? 'Low O₂' : 'Room air',
      badgeTone: (isSpo2Low ? 'warning' : 'success') as 'warning' | 'success',
      trend: (latest.spo2 > prev.spo2 ? 'up' : latest.spo2 < prev.spo2 ? 'down' : 'flat') as
        | 'up'
        | 'down'
        | 'flat',
      strokeColor: isSpo2Low ? '#B45309' : '#15803D',
    },
    rr: {
      value: String(latest.rr),
      prev: `prev ${prev.rr}`,
      badgeText: isRrHigh ? 'Tachypnea' : 'Normal',
      badgeTone: (isRrHigh ? 'warning' : 'success') as 'warning' | 'success',
      trend: (latest.rr < prev.rr ? 'down' : 'flat') as 'down' | 'flat',
      strokeColor: isRrHigh ? '#B45309' : '#00652C',
    },
  };
}

interface StatusRingCardProps {
  title: string;
  subtitle: string;
  count: number;
  total: number;
  color: string;
  borderTone?: 'default' | 'warning' | 'error';
  textTone?: 'default' | 'warning' | 'error' | 'primary';
}

export function StatusRingCard({
  title,
  subtitle,
  count,
  total,
  color,
  borderTone = 'default',
  textTone = 'default',
}: StatusRingCardProps) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius; // 138.23
  const ratio = total > 0 ? Math.min(Math.max(count / total, 0), 1) : 0;
  const visualRatio = count > 0 ? Math.max(ratio, 0.14) : 0;
  const offset = circumference * (1 - visualRatio);

  const borderClass =
    borderTone === 'warning'
      ? 'border-warning/40'
      : borderTone === 'error'
        ? 'border-light-error/35'
        : 'border-light-outline-variant/80';

  const countColor =
    textTone === 'warning'
      ? 'text-on-warning-container'
      : textTone === 'error'
        ? 'text-light-error'
        : textTone === 'primary'
          ? 'text-light-primary'
          : 'text-light-on-surface';

  const subColor =
    textTone === 'warning'
      ? 'text-on-warning-container'
      : textTone === 'error'
        ? 'text-light-error'
        : 'text-light-on-surface-variant';

  return (
    <div
      className={`bg-light-surface-container-lowest/95 border ${borderClass} rounded-md px-4 py-3 shadow-sm flex items-center gap-3`}
    >
      <div className="relative w-14 h-14 shrink-0">
        <svg
          viewBox="0 0 56 56"
          className="w-14 h-14 -rotate-90"
          role="img"
          aria-label={`${count} of ${total} ${title.toLowerCase()}`}
        >
          <circle cx="28" cy="28" r={radius} fill="none" stroke="#EAEFE6" strokeWidth="5.5" />
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeDasharray={circumference.toFixed(2)}
            strokeDashoffset={offset.toFixed(2)}
            style={{ transition: 'stroke-dashoffset 220ms cubic-bezier(0.2, 0, 0, 1)' }}
          />
        </svg>
        <span
          className={`absolute inset-0 flex items-center justify-center font-mono text-[16px] font-semibold tabular-nums ${countColor}`}
        >
          {count}
        </span>
      </div>
      <div className="min-w-0">
        <h3 className="font-headline text-[14px] font-semibold text-light-on-surface leading-tight">
          {title}
        </h3>
        <p className={`text-[12px] font-medium truncate tabular-nums mt-0.5 ${subColor}`}>
          {subtitle}
        </p>
      </div>
    </div>
  );
}

interface FluidBalanceDonutProps {
  balance: FluidBalance;
}

export function FluidBalanceDonut({ balance }: FluidBalanceDonutProps) {
  const { intakeMl, outputMl } = balance;
  const total = Math.max(intakeMl + outputMl, 1);
  const intakeRatio = intakeMl / total;
  const outputRatio = outputMl / total;

  const outerCirc = 2 * Math.PI * 32; // 201.06
  const innerCirc = 2 * Math.PI * 22; // 138.23
  const pct = intakeMl > 0 ? Math.round((outputMl / intakeMl) * 100) : 0;

  return (
    <div className="relative w-20 h-20 shrink-0">
      <svg
        viewBox="0 0 80 80"
        className="w-20 h-20 -rotate-90"
        role="img"
        aria-label={`Fluid intake ${intakeMl} mL vs output ${outputMl} mL`}
      >
        <circle cx="40" cy="40" r="32" fill="none" stroke="#EAEFE6" strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r="32"
          fill="none"
          stroke="#00652C"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={outerCirc.toFixed(2)}
          strokeDashoffset={(outerCirc * (1 - intakeRatio)).toFixed(2)}
        />
        <circle cx="40" cy="40" r="22" fill="none" stroke="#EAEFE6" strokeWidth="6" />
        <circle
          cx="40"
          cy="40"
          r="22"
          fill="none"
          stroke="#436648"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={innerCirc.toFixed(2)}
          strokeDashoffset={(innerCirc * (1 - outputRatio)).toFixed(2)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-[12px] font-semibold text-light-primary tabular-nums">
          {pct}%
        </span>
      </div>
    </div>
  );
}
