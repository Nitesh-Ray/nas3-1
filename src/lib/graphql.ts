import { ApiError, NetworkError } from './api-client'

// Dev: relative URL (Vite proxy). Deploy: VITE_API_URL = backend ka base URL.
const API = import.meta.env.VITE_API_URL ?? ''

export interface KpiSummary {
  latestYear: string
  gdpCurrent: number // ₹ lakh crore
  gdpConstant: number
  yoyGrowth: number | null // constant price, %
  sectors: number
  dataPoints: number
  yearsSpan: string
}

export interface LedgerEvent {
  kind: string // ingestion | review | model | system
  message: string
  timestamp: string
}

export function graphqlWsUrl(): string {
  if (API) return API.replace(/^http/, 'ws') + '/graphql'
  const proto = window.location.protocol === 'https:' ? 'wss' : 'ws'
  return `${proto}://${window.location.host}/graphql`
}

// Simple GraphQL query (HTTP POST). Subscription ke liye hooks/useLedgerFeed.ts dekho.
export async function gql<T>(query: string): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API}/graphql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    })
  } catch {
    throw new NetworkError('Backend tak nahi pahunch paaye. Kya uvicorn chal raha hai?')
  }
  const body = (await res.json()) as { data?: T; errors?: { message: string }[] }
  if (body.errors?.length || !body.data) {
    throw new ApiError(res.status, body.errors?.[0]?.message ?? 'GraphQL error')
  }
  return body.data
}
