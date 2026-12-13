import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AucTrendPoint } from '@/core/types/domain';
import { useTheme } from '@/shared/theme/ThemeContext';

export function AucTrendChart({ points }: { points: AucTrendPoint[] }) {
  const { chart } = useTheme();
  if (points.length === 0) return <p className="hint">No completed experiments yet.</p>;
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={points} margin={{ top: 8, right: 12, left: -8, bottom: 8 }}>
        <CartesianGrid stroke={chart.grid} />
        <XAxis dataKey="name" tick={{ fill: chart.text, fontSize: 10 }} interval={0} height={40} padding={{ left: 40, right: 40 }} />
        <YAxis domain={[0.8, 1]} tick={{ fill: chart.text, fontSize: 11 }} />
        <Tooltip />
        <Line type="monotone" dataKey="auc" name="AUC" stroke={chart.a} strokeWidth={2.5} dot={{ r: 5 }} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
