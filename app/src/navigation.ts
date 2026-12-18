import { createContext, useContext, useEffectEvent, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'

type Back = () => void
export const BackLayers = createContext<((back: Back) => () => void) | null>(null)

// Editors and viewers own their discard prompts and temporary state. Let the
// system Back button use the same callback as their visible back button.
export function useBackLayer(active: boolean, onBack: Back) {
  const register = useContext(BackLayers)
  const back = useEffectEvent(onBack)
  useLayoutEffect(() => {
    if (active) return register?.(() => back())
  }, [active, register])
}

// Keep only the depth in browser history, never a draft, identifier or title.
// Level zero is the original page, one is Mi día. On reload or unlock we
// reconcile any old levels with a fresh trail starting at Mi día.
function depth(): number {
  return history.state?.myBrainDepth ?? 0
}

function createNavigation() {
  const layers: Back[] = []
  const visit = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const fromOtherSite = depth() === 0 && visit?.type === 'navigate' && document.referrer &&
    new URL(document.referrer).origin !== location.origin
  let pages = 1
  let listening = false
  let traversing = false

  function sync() {
    if (!listening || traversing) return
    const target = pages + layers.length
    const current = depth()
    if (current > target) {
      // An in-app close (including a successful save) consumes its entries.
      traversing = true
      history.go(target - current)
    } else {
      for (let level = current + 1; level <= target; level++) {
        history.pushState({ myBrainDepth: level }, '')
      }
    }
  }

  function register(back: Back) {
    layers.push(back)
    // Batch child effects with their parents, including StrictMode remounts.
    queueMicrotask(sync)
    return () => {
      layers.splice(layers.indexOf(back), 1)
      queueMicrotask(sync)
    }
  }

  function listen(onBack: Back) {
    const restoration = history.scrollRestoration
    history.scrollRestoration = 'manual'
    listening = true
    function pop() {
      if (!traversing && depth() < pages + layers.length) {
        // Commit the new depth before reconciling. If a prompt was cancelled
        // or a save is pending, the original screen stays in place.
        flushSync(layers.at(-1) ?? onBack)
      }
      traversing = false
      sync()
    }
    window.addEventListener('popstate', pop)
    queueMicrotask(sync)
    return () => {
      listening = false
      history.scrollRestoration = restoration
      window.removeEventListener('popstate', pop)
    }
  }

  function exit() {
    listening = false
    // Only go beyond our own entries when arriving from an external site.
    // A standalone PWA can stay at the lock screen if the OS keeps it open.
    if (window.opener) window.close()
    else if (fromOtherSite) history.go(-depth() - 1)
  }

  function update(count: number) {
    pages = count
    queueMicrotask(sync)
  }

  return { register, listen, exit, update }
}

export function useNavigation(pages: number, onBack: Back) {
  const [navigation] = useState(createNavigation)
  const back = useEffectEvent(onBack)
  useLayoutEffect(() => navigation.listen(() => back()), [navigation])
  useLayoutEffect(() => navigation.update(pages), [navigation, pages])
  return navigation
}
