import { lazy, Suspense, useEffect, useSyncExternalStore } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { Site } from '@/components/site/site'

const Panel = lazy(() => import('@/panel/panel'))

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
const isPanel = () => window.location.hash.startsWith('#/painel')

export default function App() {
  const panel = useSyncExternalStore(subscribe, isPanel, () => false)

  useEffect(() => {
    document.title = panel ? 'Painel · Doce Amor' : 'Doce Amor · Cestas de café e presentes em Goiânia'
    if (panel) window.scrollTo(0, 0)
  }, [panel])

  return (
    <>
      {panel ? (
        <Suspense fallback={<div className="grid min-h-svh place-items-center text-sm text-muted-foreground">Abrindo o painel…</div>}>
          <Panel />
        </Suspense>
      ) : (
        <Site />
      )}
      <Toaster />
    </>
  )
}
