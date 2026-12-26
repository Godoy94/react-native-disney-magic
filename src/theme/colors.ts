export const colors = {
  background: '#0a1230',
  surface: '#121c45',
  surfaceAlt: '#1a2759',
  border: '#2a3a78',
  text: '#f4f6ff',
  textMuted: '#a3addb',
  primary: '#6d8bff',
  primarySoft: '#1f2c66',
  onPrimary: '#ffffff',
  accent: '#ffd166',
  success: '#4ade80',
  successSoft: '#12361f',
  danger: '#fb7185',
  dangerSoft: '#451a2b',
  headerBackground: '#0d1740',
} as const

export type Palette = typeof colors
