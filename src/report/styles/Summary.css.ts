import { globalStyle, style } from '@vanilla-extract/css'

import { narrowScreen, vars } from '@/report/styles/theme.css'

export const summary = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  margin: '1rem 0 0',
  border: `1px solid ${vars.line}`,
  borderRadius: '6px',
  background: vars.surface,
  fontVariantNumeric: 'tabular-nums',
  '@media': { [narrowScreen]: { gridTemplateColumns: '1fr' } },
})

globalStyle(`${summary} div`, {
  padding: '0.875rem 1rem',
  minWidth: '0',
  '@media': {
    [narrowScreen]: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: '0 1rem',
      padding: '0.625rem 0.875rem',
    },
  },
})

globalStyle(`${summary} div + div`, {
  borderLeft: `1px solid ${vars.line}`,
  '@media': {
    [narrowScreen]: {
      borderLeft: '0',
      borderTop: `1px solid ${vars.line}`,
    },
  },
})

globalStyle(`${summary} dt`, {
  fontSize: '0.8125rem',
  color: vars.muted,
})

globalStyle(`${summary} dd`, {
  margin: '0.125rem 0 0',
  fontSize: '1.75rem',
  fontWeight: '650',
  lineHeight: '1.2',
  letterSpacing: '-0.01em',
  '@media': {
    [narrowScreen]: {
      fontSize: '1.25rem',
      margin: '0',
    },
  },
})

export const note = style({})

globalStyle(`${summary} dd${note}`, {
  margin: '0.25rem 0 0',
  fontSize: '0.8125rem',
  fontWeight: '400',
  lineHeight: '1.5',
  letterSpacing: 'normal',
  color: vars.muted,
  textWrap: 'balance',
  '@media': { [narrowScreen]: { flexBasis: '100%', margin: '0' } },
})
