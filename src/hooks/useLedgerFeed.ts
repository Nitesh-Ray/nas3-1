import { useEffect, useState } from 'react'
import { createClient } from 'graphql-ws'
import { graphqlWsUrl, type LedgerEvent } from '../lib/graphql'

export type FeedStatus = 'connecting' | 'live' | 'offline'

// GraphQL subscription (WebSocket): backend jaise hi koi event bheje, yahan turant aata hai
export function useLedgerFeed(max = 8) {
  const [status, setStatus] = useState<FeedStatus>('connecting')
  const [events, setEvents] = useState<LedgerEvent[]>([])

  useEffect(() => {
    const client = createClient({
      url: graphqlWsUrl(),
      retryAttempts: Infinity, // server restart ho to khud dobara jud jaye
      shouldRetry: () => true,
    })
    const offConnected = client.on('connected', () => setStatus('live'))
    const offClosed = client.on('closed', () => setStatus('offline'))

    const dispose = client.subscribe<{ ledgerFeed: LedgerEvent }>(
      { query: 'subscription { ledgerFeed { kind message timestamp } }' },
      {
        next: (result) => {
          const ev = result.data?.ledgerFeed
          if (ev) setEvents((prev) => [ev, ...prev].slice(0, max))
        },
        error: () => setStatus('offline'),
        complete: () => setStatus('offline'),
      },
    )

    return () => {
      offConnected()
      offClosed()
      dispose()
      void client.dispose()
    }
  }, [max])

  return { status, events }
}
