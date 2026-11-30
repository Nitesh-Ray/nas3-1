import type { ReactNode } from 'react'
import Empty from './Empty'
import QueryState from './QueryState'

// Loading -> error -> khaali -> chart: har chart card me yehi order, ek jagah likha hua
export default function Panel({
  q,
  ok,
  children,
}: {
  q: { isPending: boolean; error: unknown }
  ok: boolean
  children: ReactNode
}) {
  if (q.isPending || q.error) return <QueryState isPending={q.isPending} error={q.error} />
  return ok ? <>{children}</> : <Empty />
}
