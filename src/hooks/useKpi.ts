import { useQuery } from '@tanstack/react-query'
import { gql, type KpiSummary } from '../lib/graphql'

const KPI_QUERY = `{
  kpiSummary {
    latestYear gdpCurrent gdpConstant yoyGrowth sectors dataPoints yearsSpan
  }
}`

// GraphQL query: sirf wahi fields maango jo chahiye
export const useKpi = () =>
  useQuery({
    queryKey: ['kpi'],
    queryFn: () => gql<{ kpiSummary: KpiSummary }>(KPI_QUERY).then((d) => d.kpiSummary),
    staleTime: 60 * 1000,
  })
