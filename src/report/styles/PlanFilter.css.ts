import { globalStyle, style } from '@vanilla-extract/css'

import { narrowScreen, vars } from '@/report/styles/theme.css'

export const planFilter = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '0.25rem 0.625rem',
  fontSize: '0.875rem',
  '@media': { [narrowScreen]: { width: '100%' } },
})

globalStyle(`${planFilter} label`, {
  fontWeight: '600',
})

export const select = style({
  font: 'inherit',
  fontSize: '1rem',
  color: vars.ink,
  background: vars.surface,
  border: `1px solid ${vars.lineStrong}`,
  borderRadius: '6px',
  padding: '0.4375rem 0.625rem',
  minHeight: '2.5rem',
  minWidth: '15rem',
  maxWidth: '100%',
  accentColor: vars.accent,
  selectors: { '&:hover': { borderColor: vars.muted } },
  '@media': { [narrowScreen]: { width: '100%' } },
})
