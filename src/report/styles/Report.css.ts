import { style } from '@vanilla-extract/css'

import { narrowScreen, vars, wideScreen } from '@/report/styles/theme.css'

export const page = style({
  maxWidth: '68rem',
  margin: '0 auto',
  padding: '1.5rem 1rem 3rem',
})

export const intro = style({
  display: 'grid',
  gap: '1.5rem',
  marginTop: '1.25rem',
  '@media': { [wideScreen]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '2.5rem', alignItems: 'start' } },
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
  alignItems: 'end',
  justifyContent: 'space-between',
  gap: '0.75rem 1.5rem',
})

export const definition = style({
  marginTop: '0.25rem',
  fontSize: '0.875rem',
  color: vars.muted,
})

export const source = style({
  marginTop: '0.125rem',
  fontSize: '0.875rem',
  color: vars.muted,
  overflowWrap: 'anywhere',
})

// The plan filter, then the download, wrapping under it on a narrow screen.
export const listControls = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '0.5rem 0.75rem',
  '@media': { [narrowScreen]: { width: '100%' } },
})
