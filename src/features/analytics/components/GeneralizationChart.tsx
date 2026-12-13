import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { GeneralizationRow } from '@/core/types/domain';
import { useTheme } from '@/shared/theme/ThemeContext';

export function GeneralizationChart({ rows }: { rows: GeneralizationRow[] }) {
  const { chart } = useTheme();
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={rows} margin={{ top: 8, right: 8, left: -12, bottom: 24 }}>
        <CartesianGrid stroke={chart.grid} vertical={false} />
        <XAxis dataKey="generator" tick={{ fill: chart.text, fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={56} />
        <YAxis domain={[40, 100]} tick={{ fill: chart.text, fontSize: 11 }} unit="%" />
        <Tooltip formatter={(v: number) => `${v.toFixed(1)}%`} />
        <Legend verticalAlign="top" height={28} />
        <Bar isAnimationActive={false} dataKey="baseline" name="Spatial ResNet-50" fill={chart.b} radius={[3, 3, 0, 0]} />
        <Bar isAnimationActive={false} dataKey="frequency" name="Frequency-domain net" fill={chart.a} radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
