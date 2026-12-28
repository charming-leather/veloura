
import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import MobileNavigation from './MobileNavigation'
import {
  triggerInteractionFeedback,
  playInteractionSound,
} from '../../services/interactionFeedback'

function AppLayout() {
  useEffect(() => {
    /**
     * Finds an interactive control and triggers feedback.
     */
    function handleInteraction(target: EventTarget | null) {
      if (!(target instanceof Element)) return

      const control = target.closest(
        'button, a, [role="button"], [role="switch"], input[type="checkbox"], input[type="radio"], select',
      )

      if (!control) return
      if (control.matches(':disabled')) return
      if (control.getAttribute('aria-disabled') === 'true') return
      if (control.closest('[data-feedback="none"]')) return

      triggerInteractionFeedback('tap')
    }

    /**
     * Detects touchscreen and mouse interactions immediately.
     */
    function handlePointerDown(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return

      handleInteraction(event.target)
    }

    /**
     * Supports keyboard activation without duplicating pointer feedback.
     */
    function handleKeyboardClick(event: MouseEvent) {
      if (event.detail !== 0) return

      handleInteraction(event.target)
    }

    /**
     * Plays an optional typing sound for keyboard input.
     */
    function handleTyping(event: KeyboardEvent) {
      const target = event.target

      if (!(target instanceof HTMLElement)) return

      const isTextField =
        (target instanceof HTMLInputElement &&
          ['text', 'email', 'search', 'number', 'tel', 'url', 'password'].includes(
            target.type,
          )) ||
        target instanceof HTMLTextAreaElement ||
        target.isContentEditable

      if (!isTextField || event.ctrlKey || event.altKey || event.metaKey) {
        return
      }

      if (event.key.length === 1 || event.key === 'Backspace') {
        playInteractionSound('typing')
      }
    }

    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('click', handleKeyboardClick, true)
    document.addEventListener('keydown', handleTyping, true)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('click', handleKeyboardClick, true)
      document.removeEventListener('keydown', handleTyping, true)
    }
  }, [])

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-content">
        <Outlet />
      </main>

      <MobileNavigation />
    </div>
  )
}

export default AppLayout
