import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { SpectrumPoint } from '@/core/types/domain';
import { useTheme } from '@/shared/theme/ThemeContext';

export function SpectrumChart({ points }: { points: SpectrumPoint[] }) {
  const { chart } = useTheme();
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={points} margin={{ top: 8, right: 8, left: -12, bottom: 16 }}>
        <CartesianGrid stroke={chart.grid} />
        <XAxis dataKey="frequency" tick={{ fill: chart.text, fontSize: 11 }} label={{ value: 'normalised frequency', position: 'insideBottom', offset: -8, fill: chart.text, fontSize: 11 }} />
        <YAxis tick={{ fill: chart.text, fontSize: 11 }} />
        <Tooltip />
        <Legend verticalAlign="top" height={28} />
        <Line type="monotone" isAnimationActive={false} dataKey="real" name="Real" stroke={chart.c} dot={false} strokeWidth={2} />
        <Line type="monotone" isAnimationActive={false} dataKey="gan" name="GAN" stroke={chart.b} dot={false} strokeWidth={2} />
        <Line type="monotone" isAnimationActive={false} dataKey="diffusion" name="Diffusion" stroke={chart.a} dot={false} strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
}
