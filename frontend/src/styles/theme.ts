import { colors } from './colors'
import { typography } from './typography'
import { animations } from './animations'
import { shadows } from './shadows'

export const theme = {
  colors,
  typography,
  animations,
  shadows,

  spacing: {
    sidebar: '260px',
    sidebarCollapsed: '72px',
    header: '64px',
    contentPadding: '24px',
  },

  borderRadius: {
    sm: '6px',
    md: '10px',
    lg: '14px',
    xl: '20px',
    '2xl': '28px',
    full: '9999px',
  },

  glass: {
    dark: 'rgba(13, 17, 23, 0.8)',
    light: 'rgba(255, 255, 255, 0.05)',
    border: 'rgba(255, 255, 255, 0.08)',
    borderHover: 'rgba(255, 255, 255, 0.15)',
  },
} as const

export type Theme = typeof theme
