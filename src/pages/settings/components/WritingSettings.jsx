import { CALM_SWATCHES, getCalmSwatch } from '../../../constants/preferences.js';
import SettingsCard from './SettingsCard.jsx';
import SettingRow from './SettingRow.jsx';

export default function WritingSettings({ settings, onUpdate }) {
  const activeSwatch = getCalmSwatch(settings.calmColor);

  return (
    <SettingsCard eyebrow="03 · Writing & Moodboard" meta="Default mood tone">
      <SettingRow
        label="Default calm colour"
        description={`Used when creating a new calm mood entry (${activeSwatch.label}).`}
      >
        <div className="pg-swatch-row" role="group" aria-label="Default calm colour">
          {CALM_SWATCHES.map((swatch) => {
            const isActive = swatch.color === activeSwatch.color;
            return (
              <button
                key={swatch.key}
                type="button"
                className={`pg-swatch-btn ${isActive ? 'active' : ''}`}
                style={{ '--swatch-color': swatch.color }}
                title={swatch.label}
                aria-label={swatch.label}
                aria-pressed={isActive}
                onClick={() => onUpdate({ calmColor: swatch.color })}
              />
            );
          })}
        </div>
      </SettingRow>
    </SettingsCard>
  );
}
