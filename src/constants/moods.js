/**
 * Soft pastel mood palette tuned to Pages' warm parchment, sage, and olive theme.
 * Keeps all 7 mood keys used by existing entries & NewEntryPage.
 */
export const MOODS = [
  {
    key: 'calm',
    label: 'Calm',
    color: '#BFD3C1',
    soft: '#EEF4EE',
    bar: '#97B89B',
  },
  {
    key: 'happy',
    label: 'Happy',
    color: '#F6D58E',
    soft: '#FDF5E1',
    bar: '#E3BA60',
  },
  {
    key: 'excited',
    label: 'Excited',
    color: '#F2B08F',
    soft: '#FDEEE6',
    bar: '#DE8F67',
  },
  {
    key: 'productive',
    label: 'Productive',
    color: '#B5D6CE',
    soft: '#EAF4F1',
    bar: '#82B5A9',
  },
  {
    key: 'sad',
    label: 'Sad',
    color: '#A9BFD6',
    soft: '#ECF2F8',
    bar: '#7FA0C2',
  },
  {
    key: 'angry',
    label: 'Angry',
    color: '#D99A92',
    soft: '#F8EBE9',
    bar: '#C0756C',
  },
  {
    key: 'anxious',
    label: 'Anxious',
    color: '#C9BBD9',
    soft: '#F3EFF7',
    bar: '#A996C0',
  },
  {
    key: 'tired',
    label: 'Tired',
    color: '#CFC8BC',
    soft: '#F3F0EA',
    bar: '#B0A696',
  },
];

export const MOOD_MAP = Object.fromEntries(MOODS.map((m) => [m.key, m]));
export const DEFAULT_MOOD = MOOD_MAP.calm;
