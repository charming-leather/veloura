
import { useState } from 'react'
import {
  Volume2,
  VolumeX,
  Smartphone,
  Keyboard,
  Settings2,
  Play,
  Check,
  RotateCcw,
} from 'lucide-react'
import {
  getInteractionSettings,
  saveInteractionSettings,
  playInteractionSound,
  defaultInteractionSettings,
  type InteractionSettings,
} from '../services/interactionFeedback'

function Settings() {
  const [settings, setSettings] = useState<InteractionSettings>(
    () => getInteractionSettings(),
  )

  const [saveMessage, setSaveMessage] = useState(
    'Your preferences are saved automatically on this device.',
  )

  /**
   * Updates a preference and saves it immediately.
   */
  function updateSetting<K extends keyof InteractionSettings>(
    key: K,
    value: InteractionSettings[K],
  ) {
    const updatedSettings = {
      ...settings,
      [key]: value,
    }

    setSettings(updatedSettings)
    saveInteractionSettings(updatedSettings)
    setSaveMessage('Your preferences have been saved.')
  }

  /**
   * Restores the default interaction preferences.
   */
  function resetSettings() {
    const confirmed = window.confirm(
      'Are you sure you want to restore the default interaction settings?',
    )

    if (!confirmed) return

    const defaults = { ...defaultInteractionSettings }

    setSettings(defaults)
    saveInteractionSettings(defaults)
    setSaveMessage('Your settings have been restored to default.')
  }

  return (
    <div className="page-container settings-page">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Personalise how Veloura responds to your interactions.</p>
        </div>
      </div>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-heading-icon">
            <Volume2 size={20} />
          </div>
          <div>
            <h2>Sound effects</h2>
            <p>Choose how Veloura sounds when you interact with it.</p>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            {settings.soundEnabled ? (
              <Volume2 size={19} />
            ) : (
              <VolumeX size={19} />
            )}
            <div>
              <strong>Touch sounds</strong>
              <span>
                {settings.soundEnabled
                  ? 'Digital Pop sounds are enabled.'
                  : 'Touch sounds are currently disabled.'}
              </span>
            </div>
          </div>

          <button
            type="button"
            className={`settings-toggle ${settings.soundEnabled ? 'enabled' : ''}`}
            role="switch"
            aria-label="Touch sounds"
            aria-checked={settings.soundEnabled}
            onClick={() =>
              updateSetting('soundEnabled', !settings.soundEnabled)
            }
          >
            <span />
          </button>
        </div>

        <div className="settings-option settings-volume-option">
          <div className="settings-option-info">
            <Volume2 size={19} />
            <div>
              <strong>Sound volume</strong>
              <span>Adjust the volume of interaction sounds.</span>
            </div>
          </div>

          <div className="settings-volume-control">
            <input
              type="range"
              min="0.05"
              max="1"
              step="0.05"
              value={settings.soundVolume}
              onChange={(event) =>
                updateSetting('soundVolume', Number(event.target.value))
              }
              disabled={!settings.soundEnabled}
              aria-label="Sound volume"
            />
            <span>{Math.round(settings.soundVolume * 100)}%</span>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <Keyboard size={19} />
            <div>
              <strong>Typing sounds</strong>
              <span>
                {settings.typingSoundEnabled
                  ? 'Soft typing sounds are enabled.'
                  : 'Optional soft sounds while typing.'}
              </span>
            </div>
          </div>

          <button
            type="button"
            className={`settings-toggle ${settings.typingSoundEnabled ? 'enabled' : ''}`}
            role="switch"
            aria-label="Typing sounds"
            aria-checked={settings.typingSoundEnabled}
            onClick={() =>
              updateSetting(
                'typingSoundEnabled',
                !settings.typingSoundEnabled,
              )
            }
            disabled={!settings.soundEnabled}
          >
            <span />
          </button>
        </div>

        <button
          type="button"
          className="settings-test-button"
          data-feedback="none"
          onClick={() => playInteractionSound('tap')}
          disabled={!settings.soundEnabled}
        >
          <Play size={16} />
          Test sound
        </button>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-heading-icon">
            <Smartphone size={20} />
          </div>
          <div>
            <h2>Haptic feedback</h2>
            <p>Enable a gentle vibration on supported devices.</p>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <Smartphone size={19} />
            <div>
              <strong>Vibration</strong>
              <span>
                {settings.vibrationEnabled
                  ? 'Vibration feedback is enabled.'
                  : 'Vibration feedback is disabled.'}
              </span>
            </div>
          </div>

          <button
            type="button"
            className={`settings-toggle ${settings.vibrationEnabled ? 'enabled' : ''}`}
            role="switch"
            aria-label="Vibration"
            aria-checked={settings.vibrationEnabled}
            onClick={() =>
              updateSetting(
                'vibrationEnabled',
                !settings.vibrationEnabled,
              )
            }
          >
            <span />
          </button>
        </div>
      </section>

      <div className="settings-note" role="status" aria-live="polite">
        <Check size={17} />
        <span>{saveMessage}</span>
      </div>

      <div className="settings-cash-note">
        <Settings2 size={18} />
        <div>
          <strong>Cash-register sound</strong>
          <p>
            Your original cash-register sound when recording a sale remains
            separate from these interaction settings.
          </p>
        </div>
      </div>

      <button
        type="button"
        className="settings-reset-button"
        onClick={resetSettings}
      >
        <RotateCcw size={16} />
        Restore default settings
      </button>
    </div>
  )
}

export default Settings
