import { WRITING_FONTS, WRITING_FONT_MAP } from '../../../constants/preferences.js';
import SettingsCard from './SettingsCard.jsx';
import SettingRow from './SettingRow.jsx';

const THEME_OPTIONS = [
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
  { key: 'system', label: 'System' },
];

export default function AppearanceSettings({ settings, onUpdate }) {
  const activeFont = WRITING_FONT_MAP[settings.writingFont] || WRITING_FONTS[0];

  return (
    <SettingsCard eyebrow="02 · Appearance" meta="Updates instantly">
      <SettingRow
        label="Theme"
        description="Switch the look of Pages across every view."
        bordered
      >
        <div className="pg-segmented" role="group" aria-label="Theme">
          {THEME_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              className={`pg-seg-btn ${settings.theme === option.key ? 'active' : ''}`}
              aria-pressed={settings.theme === option.key}
              onClick={() => onUpdate({ theme: option.key })}
            >
              {option.label}
            </button>
          ))}
        </div>
      </SettingRow>

      <div className="pg-font-block">
        <SettingRow
          label="Writing font"
          description="Applies to the journal editor and entry text."
          htmlFor="pg-writing-font"
        >
          <select
            id="pg-writing-font"
            className="pg-select"
            value={activeFont.key}
            onChange={(e) => onUpdate({ writingFont: e.target.value })}
          >
            {WRITING_FONTS.map((font) => (
              <option key={font.key} value={font.key}>
                {font.label}
              </option>
            ))}
          </select>
        </SettingRow>

        <p className="pg-font-preview" style={{ fontFamily: activeFont.stack }}>
          “Quiet evenings help me notice the small moments worth keeping.”
        </p>
      </div>
    </SettingsCard>
  );
}
