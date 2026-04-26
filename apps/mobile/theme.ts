// NUDGE: Global design tokens — single source of truth for colors, type, radius, shadow.
export const theme = {
  colors: {
    background: '#FAFAF8',
    surface: '#FFFFFF',
    surfaceWarm: '#F5F0EB',

    textPrimary: '#1A1A18',
    textSecondary: '#5F5E5A',
    textMuted: '#888780',
    textInverse: '#FAFAF8',

    accent: '#534AB7',
    accentLight: '#F0EFFB',

    amber: '#BA7517',
    amberBackground: '#FEF3DC',
    amberText: '#633806',

    success: '#3B6D11',
    successBackground: '#F0F7EB',

    border: '#EBEBEB',
    borderStrong: '#D4D4D0',

    red: '#C0392B',
    redBackground: '#FEF0EE',

    shadow: 'rgba(26, 26, 24, 0.08)',
    shadowStrong: 'rgba(26, 26, 24, 0.16)',
  },

  radius: {
    sm: 8,
    md: 14,
    lg: 20,
    xl: 28,
    full: 999,
  },

  shadow: {
    card: {
      shadowColor: '#1A1A18',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
      elevation: 4,
    },
    cardStrong: {
      shadowColor: '#1A1A18',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
      elevation: 8,
    },
  },

  fonts: {
    regular: 'Manrope-Regular',
    medium: 'Manrope-Medium',
    semibold: 'Manrope-SemiBold',
    bold: 'Manrope-Bold',
    extrabold: 'Manrope-ExtraBold',
  },
}
