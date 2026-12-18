import { useEffectEvent, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'

const gracePeriod = 2 * 60 * 1000

export function useAutoLock(onLock: () => void) {
  const lock = useEffectEvent(onLock)
  const [away, setAway] = useState(document.hidden)

  useLayoutEffect(() => {
    let leftAt: number | undefined
    let timer: number | undefined

    function expire() {
      timer = undefined
      // Commit the lock before a queued resume event can uncover the page.
      flushSync(() => lock())
    }

    function hide() {
      if (leftAt !== undefined) return
      document.documentElement.setAttribute('data-private-hidden', '')
      setAway(true)
      leftAt = Date.now()
      timer = window.setTimeout(expire, gracePeriod)
    }

    function resume() {
      if (document.hidden || leftAt === undefined) return
      window.clearTimeout(timer)
      // A suspended PWA may never run the timer. Check before revealing any content.
      const elapsed = Date.now() - leftAt
      if (timer !== undefined && (elapsed >= gracePeriod || elapsed < 0)) expire()
      leftAt = undefined
      setAway(false)
      document.documentElement.removeAttribute('data-private-hidden')
    }

    function visibility() {
      if (document.hidden) hide()
      else resume()
    }

    if (document.hidden) hide()
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', hide)
    window.addEventListener('pageshow', resume)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', hide)
      window.removeEventListener('pageshow', resume)
      document.documentElement.removeAttribute('data-private-hidden')
    }
  }, [])

  return away
}
