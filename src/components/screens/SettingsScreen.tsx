import { FilmSlate, FloppyDisk, StarFourIcon, Trash } from '@phosphor-icons/react'
import type { GameSave } from '../../types'

interface SettingsScreenProps {
  save: GameSave
  onReset: () => void
  onReplayCredits: () => void
}

export function SettingsScreen({ save, onReset, onReplayCredits }: SettingsScreenProps) {
  return (
    <section className="settings-view" aria-labelledby="settings-title">
      <div className="settings-heading">
        <div>
          <p className="eyebrow">Starcrest Dragons</p>
          <h1 id="settings-title">Settings</h1>
          <p>Manage this device's local game progress.</p>
        </div>
      </div>

      <div className="settings-grid">
        <section className="settings-card">
          <span className="settings-card-icon" aria-hidden="true"><StarFourIcon size={32} weight="fill" /></span>
          <h2>Adventure</h2>
          <dl className="settings-summary">
            <div><dt>Player</dt><dd>{save.playerName}</dd></div>
            <div><dt>Gym Badges</dt><dd>{save.badges.length} / 8</dd></div>
            <div><dt>Dragons caught</dt><dd>{save.caught.length} / 121</dd></div>
            <div><dt>Championship</dt><dd>{save.championDefeated ? 'Won' : 'In progress'}</dd></div>
          </dl>
        </section>

        <section className="settings-card">
          <span className="settings-card-icon save-icon" aria-hidden="true"><FloppyDisk size={32} weight="fill" /></span>
          <h2>Save data</h2>
          <p>Your progress saves automatically in this browser. No account or manual save is required.</p>
          <p className="settings-note">Clearing browser storage or using Reset Progress will remove this adventure from this device.</p>
        </section>

        <section className="settings-card settings-danger-card">
          <span className="settings-card-icon danger-icon" aria-hidden="true"><Trash size={32} weight="fill" /></span>
          <h2>Reset progress</h2>
          <p>Erase this save and begin a new Starcrest Dragons adventure from the title screen.</p>
          <button className="danger-button" type="button" onClick={onReset}>Reset Progress</button>
        </section>

        {save.championDefeated && (
          <section className="settings-card settings-credits-card">
            <span className="settings-card-icon credits-icon" aria-hidden="true"><FilmSlate size={32} weight="fill" /></span>
            <h2>Credits</h2>
            <p>Relive the ending credits and celebrate your victory as Starcrest Champion.</p>
            <button className="secondary-button settings-credits-button" type="button" onClick={onReplayCredits}>
              Replay credits
            </button>
          </section>
        )}
      </div>
    </section>
  )
}
