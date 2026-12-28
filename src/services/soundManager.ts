
let audioContext: AudioContext | null = null

/**
 * Plays a short cash-register sound when a sale is recorded.
 */
export function playCashSound() {
  try {
    const AudioContextClass = window.AudioContext

    if (!AudioContextClass) return

    audioContext ??= new AudioContextClass()

    const context = audioContext
    void context.resume()

    const notes = [
      { frequency: 880, delay: 0, duration: 0.16 },
      { frequency: 1174.66, delay: 0.11, duration: 0.2 },
      { frequency: 1567.98, delay: 0.22, duration: 0.3 },
    ]

    notes.forEach(({ frequency, delay, duration }) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()

      const startTime = context.currentTime + delay
      const endTime = startTime + duration

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(frequency, startTime)

      gain.gain.setValueAtTime(0.0001, startTime)
      gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, endTime)

      oscillator.connect(gain)
      gain.connect(context.destination)

      oscillator.start(startTime)
      oscillator.stop(endTime)
    })
  } catch (error) {
    console.warn('Could not play the cash-register sound:', error)
  }
}
