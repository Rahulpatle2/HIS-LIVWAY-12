import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import type { FluidBalance, VitalSeriesPoint } from '../types/clinical';
import { colors, fonts, radii, shadowCard } from '../theme';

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
      const x = arr.length === 1 ? width / 2 : padX + (idx / (arr.length - 1)) * (width - padX * 2);
      const norm = (v - rawMin) / span;
      const y = height - padBottom - norm * (height - padTop - padBottom);
      return { x, y };
    });

  const pts = mapPoints(values);
  const linePath = buildSmoothPath(pts);
  const areaPath =
    pts.length > 0
      ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} 38 L ${pts[0].x.toFixed(1)} 38 Z`
      : '';
  const secondaryPath = secondaryValues ? buildSmoothPath(mapPoints(secondaryValues)) : null;
  const last = pts[pts.length - 1];

  const isWarn = badgeTone === 'warning';
  const badgeBg = isWarn
    ? colors.warningContainer
    : badgeTone === 'success'
      ? colors.successContainer
      : colors.secondaryContainer;
  const badgeFg = isWarn
    ? colors.onWarningContainer
    : badgeTone === 'success'
      ? colors.onSuccessContainer
      : colors.onSecondaryContainer;
  const iconName =
    trend === 'down' ? 'trending-down' : trend === 'up' ? 'trending-up' : 'remove';

  return (
    <View
      style={[
        styles.sparkCard,
        { borderColor: isWarn ? 'rgba(180,83,9,0.45)' : colors.outlineVariant },
      ]}
    >
      <View style={styles.sparkTop}>
        <Text style={[styles.sparkLabel, { color: isWarn ? colors.onWarningContainer : colors.onSurfaceVariant }]}>
          {label}
        </Text>
        <View style={[styles.sparkBadge, { backgroundColor: badgeBg }]}>
          {label !== 'Resp rate' && <Ionicons name={iconName} size={11} color={badgeFg} />}
          <Text style={[styles.sparkBadgeText, { color: badgeFg }]}>{badgeText}</Text>
        </View>
      </View>

      <View style={styles.sparkValueRow}>
        <Text style={[styles.sparkValue, { color: isWarn ? colors.onWarningContainer : colors.onSurface }]}>
          {value}
          {!!unit && <Text style={styles.sparkUnit}> {unit}</Text>}
        </Text>
        <Text style={styles.sparkPrev} numberOfLines={1}>
          {prevLabel}
        </Text>
      </View>

      <Svg viewBox={`0 0 ${width} ${height}`} width="100%" height={40}>
        <Defs>
          <LinearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={strokeColor} stopOpacity="0.26" />
            <Stop offset="1" stopColor={strokeColor} stopOpacity="0.02" />
          </LinearGradient>
        </Defs>
        <Line x1="0" y1="21" x2={width} y2="21" stroke={colors.outlineVariant} strokeWidth="1" strokeDasharray="3,3" />
        <Path d={areaPath} fill={`url(#grad-${id})`} />
        <Path d={linePath} fill="none" stroke={strokeColor} strokeWidth="2.25" strokeLinecap="round" />
        {secondaryPath && (
          <Path d={secondaryPath} fill="none" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="4,2" opacity={0.65} />
        )}
        {pts.slice(1, -1).map((pt, i) => (
          <Circle key={i} cx={pt.x} cy={pt.y} r="2.2" fill={strokeColor} opacity={0.55 + i * 0.1} />
        ))}
        {last && (
          <>
            <Circle cx={last.x} cy={last.y} r="5" fill={strokeColor} opacity={0.2} />
            <Circle cx={last.x} cy={last.y} r="3" fill={strokeColor} stroke="#FFFFFF" strokeWidth="1.5" />
          </>
        )}
      </Svg>
    </View>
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
      trend: (latest.temp < prev.temp ? 'down' : latest.temp > prev.temp ? 'up' : 'flat') as 'down' | 'up' | 'flat',
      strokeColor: isTempHigh ? colors.warning : colors.success,
    },
    pulse: {
      value: String(latest.pulse),
      prev: `prev ${prev.pulse}`,
      badgeText: isPulseHigh ? 'Elevated' : latest.pulse < prev.pulse ? 'Settling' : 'Normal',
      badgeTone: (isPulseHigh ? 'warning' : 'success') as 'warning' | 'success',
      trend: (latest.pulse < prev.pulse ? 'down' : latest.pulse > prev.pulse ? 'up' : 'flat') as 'down' | 'up' | 'flat',
      strokeColor: isPulseHigh ? colors.warning : colors.primary,
    },
    bp: {
      value: `${latest.bpSys}/${latest.bpDia}`,
      badgeText: latest.bpSys >= 140 ? 'Elevated' : 'Stable',
      badgeTone: (latest.bpSys >= 140 ? 'warning' : 'neutral') as 'warning' | 'neutral',
      trend: 'flat' as const,
      strokeColor: latest.bpSys >= 140 ? colors.warning : colors.secondary,
    },
    spo2: {
      value: String(latest.spo2),
      prev: `prev ${prev.spo2}`,
      badgeText: isSpo2Low ? 'Low O₂' : 'Room air',
      badgeTone: (isSpo2Low ? 'warning' : 'success') as 'warning' | 'success',
      trend: (latest.spo2 > prev.spo2 ? 'up' : latest.spo2 < prev.spo2 ? 'down' : 'flat') as 'up' | 'down' | 'flat',
      strokeColor: isSpo2Low ? colors.warning : colors.success,
    },
    rr: {
      value: String(latest.rr),
      prev: `prev ${prev.rr}`,
      badgeText: isRrHigh ? 'Tachypnea' : 'Normal',
      badgeTone: (isRrHigh ? 'warning' : 'success') as 'warning' | 'success',
      trend: (latest.rr < prev.rr ? 'down' : 'flat') as 'down' | 'flat',
      strokeColor: isRrHigh ? colors.warning : colors.primary,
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
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(Math.max(count / total, 0), 1) : 0;
  const visualRatio = count > 0 ? Math.max(ratio, 0.14) : 0;
  const offset = circumference * (1 - visualRatio);

  const borderColor =
    borderTone === 'warning'
      ? 'rgba(180,83,9,0.4)'
      : borderTone === 'error'
        ? 'rgba(186,26,26,0.35)'
        : colors.outlineVariant;

  const numColor =
    textTone === 'warning'
      ? colors.onWarningContainer
      : textTone === 'error'
        ? colors.error
        : textTone === 'primary'
          ? colors.primary
          : colors.onSurface;

  const subColor =
    textTone === 'warning'
      ? colors.onWarningContainer
      : textTone === 'error'
        ? colors.error
        : colors.onSurfaceVariant;

  return (
    <View style={[styles.ringCard, { borderColor }]}>
      <View style={styles.ringWrap}>
        <Svg width={54} height={54} viewBox="0 0 56 56">
          <Circle cx="28" cy="28" r={radius} fill="none" stroke={colors.surfaceContainer} strokeWidth="5.5" />
          <Circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={`${offset}`}
            transform="rotate(-90 28 28)"
          />
        </Svg>
        <View style={styles.ringCenter}>
          <Text style={[styles.ringNum, { color: numColor }]}>{count}</Text>
        </View>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.ringTitle}>{title}</Text>
        <Text style={[styles.ringSub, { color: subColor }]} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
    </View>
  );
}

export function FluidBalanceDonut({ balance }: { balance: FluidBalance }) {
  const { intakeMl, outputMl } = balance;
  const total = Math.max(intakeMl + outputMl, 1);
  const outerCirc = 2 * Math.PI * 32;
  const innerCirc = 2 * Math.PI * 22;
  const pct = intakeMl > 0 ? Math.round((outputMl / intakeMl) * 100) : 0;

  return (
    <View style={{ width: 80, height: 80, position: 'relative' }}>
      <Svg width={80} height={80} viewBox="0 0 80 80">
        <Circle cx="40" cy="40" r="32" fill="none" stroke={colors.surfaceContainer} strokeWidth="8" />
        <Circle
          cx="40"
          cy="40"
          r="32"
          fill="none"
          stroke={colors.primary}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${outerCirc}`}
          strokeDashoffset={`${outerCirc * (1 - intakeMl / total)}`}
          transform="rotate(-90 40 40)"
        />
        <Circle cx="40" cy="40" r="22" fill="none" stroke={colors.surfaceContainer} strokeWidth="6" />
        <Circle
          cx="40"
          cy="40"
          r="22"
          fill="none"
          stroke={colors.secondary}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${innerCirc}`}
          strokeDashoffset={`${innerCirc * (1 - outputMl / total)}`}
          transform="rotate(-90 40 40)"
        />
      </Svg>
      <View style={styles.ringCenter}>
        <Text style={{ fontFamily: fonts.mono, fontSize: 12, fontWeight: '700', color: colors.primary }}>
          {pct}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sparkCard: {
    flex: 1,
    minWidth: 138,
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderRadius: radii.md,
    padding: 12,
    gap: 6,
    ...shadowCard,
  },
  sparkTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  sparkLabel: { fontSize: 12, fontWeight: '600' },
  sparkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  sparkBadgeText: { fontSize: 10, fontWeight: '600' },
  sparkValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 4,
  },
  sparkValue: { fontFamily: fonts.mono, fontSize: 18, fontWeight: '700' },
  sparkUnit: { fontSize: 11, fontWeight: '400', color: colors.onSurfaceVariant },
  sparkPrev: { fontFamily: fonts.mono, fontSize: 11, color: colors.onSurfaceVariant },
  ringCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...shadowCard,
  },
  ringWrap: { width: 54, height: 54, position: 'relative' },
  ringCenter: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringNum: { fontFamily: fonts.mono, fontSize: 16, fontWeight: '700' },
  ringTitle: { fontSize: 14, fontWeight: '700', color: colors.onSurface },
  ringSub: { fontSize: 12, fontWeight: '500', marginTop: 1 },
});
