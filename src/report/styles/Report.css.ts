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

export const sampleNote = style({
  marginTop: '1.25rem',
  padding: '0.625rem 0.875rem',
  border: '1px solid #c4d5e2',
  borderRadius: '6px',
  background: vars.accentWash,
  maxWidth: '65ch',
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
