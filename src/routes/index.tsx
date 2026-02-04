import { experimental_streamedQuery, QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { useState } from 'react'
import { setTimeout } from 'timers/promises'

let counter = 0
const queryClient = new QueryClient()

export const Route = createFileRoute('/')({ component: App })

const streamFeed = createServerFn({ method: 'GET' }).handler(async function*({ signal }) {
  const id = counter++

  while (true) {
    if (signal.aborted) {
      console.log(`Stream ${id} aborted`)
      return
    }

    const value = Math.random()
    console.log(`Stream ${id} yielding value:`, value)

    yield value

    await setTimeout(1000)
  }
})

function Feed() {
  const { data } = useQuery({
    queryKey: ['streamFeed'],
    queryFn: experimental_streamedQuery({
      streamFn: ({ signal }) => streamFeed({ signal }),
    }),
  })

  return <pre>{JSON.stringify(data, null, 2)}</pre>
}

function App() {
  const [key, setKey] = useState(crypto.randomUUID());

  return (
    <QueryClientProvider client={queryClient}>
      <button onClick={() => setKey(crypto.randomUUID())}>Reset feed</button>
      <Feed key={key} />
    </QueryClientProvider>
  )
}
