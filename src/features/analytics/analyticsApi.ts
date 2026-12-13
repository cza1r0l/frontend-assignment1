import { http } from '@/core/api/httpClient';
import type { AnalyticsBundle, AnalyticsSummary, AucTrendPoint, GeneralizationRow, SpectrumPoint } from '@/core/types/domain';

export const analyticsApi = {
  /** Four independent endpoints fetched concurrently and assembled into one bundle. */
  async loadAll(): Promise<AnalyticsBundle> {
    const [summary, generalization, spectrum, aucTrend] = await Promise.all([
      http.get<AnalyticsSummary>('/analytics/summary'),
      http.get<GeneralizationRow[]>('/analytics/generalization'),
      http.get<SpectrumPoint[]>('/analytics/spectrum'),
      http.get<AucTrendPoint[]>('/analytics/auc-trend'),
    ]);
    return { summary, generalization, spectrum, aucTrend };
  },
};
