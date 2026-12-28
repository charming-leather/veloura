
const SETTINGS_KEY = 'veloura-interaction-settings'

export interface InteractionSettings {
  soundEnabled: boolean
  vibrationEnabled: boolean
  typingSoundEnabled: boolean
  soundVolume: number
}

export const defaultInteractionSettings: InteractionSettings = {
  soundEnabled: true,
  vibrationEnabled: true,
  typingSoundEnabled: false,
  soundVolume: 0.35,
}

let audioContext: AudioContext | null = null

/**
 * Loads saved interaction preferences from local storage.
 */
export function getInteractionSettings(): InteractionSettings {
  try {
    const savedSettings = localStorage.getItem(SETTINGS_KEY)

    if (!savedSettings) return defaultInteractionSettings

    return {
      ...defaultInteractionSettings,
      ...JSON.parse(savedSettings),
    }
  } catch {
    return defaultInteractionSettings
  }
}

/**
 * Saves interaction preferences to local storage.
 */
export function saveInteractionSettings(
  settings: InteractionSettings,
) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

/**
 * Plays a subtle digital pop sound for app interactions.
 */
export function playInteractionSound(
  type: 'tap' | 'typing' = 'tap',
) {
  const settings = getInteractionSettings()

  if (!settings.soundEnabled) return
  if (type === 'typing' && !settings.typingSoundEnabled) return

  try {
    if (!window.AudioContext) return

    audioContext ??= new window.AudioContext()

    const context = audioContext

    if (context.state === 'suspended') {
      void context.resume()
    }

    const oscillator = context.createOscillator()
    const gain = context.createGain()

    const startTime = context.currentTime
    const duration = type === 'typing' ? 0.025 : 0.095

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(
      type === 'typing' ? 560 : 420,
      startTime,
    )

    oscillator.frequency.exponentialRampToValueAtTime(
      type === 'typing' ? 390 : 760,
      startTime + duration,
    )

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.exponentialRampToValueAtTime(
      settings.soundVolume * 0.32,
      startTime + 0.006,
    )
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + duration,
    )

    oscillator.connect(gain)
    gain.connect(context.destination)

    oscillator.start(startTime)
    oscillator.stop(startTime + duration + 0.02)
  } catch (error) {
    console.warn('Could not play interaction sound:', error)
  }
}

/**
 * Triggers a light vibration on supported devices.
 */
export function playInteractionVibration() {
  const settings = getInteractionSettings()

  if (!settings.vibrationEnabled) return

  try {
    if ('vibrate' in navigator) {
      navigator.vibrate(12)
    }
  } catch {
    // Vibration is optional and may not be supported.
  }
}

/**
 * Plays the sound and vibration for a normal app interaction.
 */
export function triggerInteractionFeedback(
  type: 'tap' | 'typing' = 'tap',
) {
  playInteractionSound(type)

  if (type === 'tap') {
    playInteractionVibration()
  }
}

/**
 * Plays a special money sound when the calculator completes a calculation.
 */
export function playCalculatorMoneySound() {
  const settings = getInteractionSettings()

  if (!settings.soundEnabled) return

  try {
    if (!window.AudioContext) return

    audioContext ??= new window.AudioContext()

    const context = audioContext
    void context.resume()

    const notes = [
      { frequency: 880, delay: 0, duration: 0.13 },
      { frequency: 1174.66, delay: 0.12, duration: 0.16 },
      { frequency: 1567.98, delay: 0.25, duration: 0.3 },
    ]

    notes.forEach(({ frequency, delay, duration }) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()

      const startTime = context.currentTime + delay
      const endTime = startTime + duration

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(frequency, startTime)

      gain.gain.setValueAtTime(0.0001, startTime)
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.0001, settings.soundVolume * 0.45),
        startTime + 0.015,
      )
      gain.gain.exponentialRampToValueAtTime(0.0001, endTime)

      oscillator.connect(gain)
      gain.connect(context.destination)

      oscillator.start(startTime)
      oscillator.stop(endTime)
    })
  } catch (error) {
    console.warn('Could not play calculator money sound:', error)
  }
}
