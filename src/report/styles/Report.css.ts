import { globalStyle, style } from '@vanilla-extract/css'

import { vars } from '@/report/styles/theme.css'

export const page = style({
  maxWidth: '68rem',
  margin: '0 auto',
  padding: '1.5rem 1rem 3rem',
})

export const masthead = style({})

globalStyle(`${masthead} p`, {
  marginTop: '0.25rem',
  color: vars.muted,
  maxWidth: '65ch',
})

export const nothingOver = style({
  marginTop: '1rem',
  padding: '0.875rem 1rem',
  border: `1px solid ${vars.line}`,
  borderRadius: '6px',
  background: vars.surface,
  fontWeight: '600',
})

export const results = style({
  marginTop: '2rem',
})

export const resultsHead = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '0.75rem 1.5rem',
})
