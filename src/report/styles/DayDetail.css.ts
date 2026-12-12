import { globalStyle, style } from '@vanilla-extract/css'

import { narrowScreen, vars, wideScreen } from '@/report/styles/theme.css'

export const action = style({
  maxWidth: '65ch',
  fontWeight: '600',
})

export const sessions = style({
  width: '100%',
  marginTop: '0.75rem',
  borderCollapse: 'collapse',
  border: `1px solid ${vars.line}`,
  background: vars.surface,
  fontSize: '0.875rem',
  fontVariantNumeric: 'tabular-nums',
  '@media': { [narrowScreen]: { display: 'block' } },
})

export const notCounted = style({
  fontWeight: '600',
})

globalStyle(`${sessions} caption`, {
  captionSide: 'top',
  padding: '0 0 0.375rem',
  textAlign: 'left',
  fontWeight: '600',
  color: vars.muted,
  '@media': { [narrowScreen]: { display: 'block', padding: '0.5rem 0.75rem 0' } },
})

globalStyle(`${sessions} th, ${sessions} td`, {
  padding: '0.375rem 0.5rem',
  textAlign: 'left',
  verticalAlign: 'top',
  whiteSpace: 'nowrap',
  '@media': { [wideScreen]: { padding: '0.375rem 0.75rem' } },
})

globalStyle(`${sessions} thead th`, {
  whiteSpace: 'normal',
  verticalAlign: 'bottom',
  fontSize: '0.8125rem',
  fontWeight: '600',
  color: vars.muted,
  borderBottom: `1px solid ${vars.lineStrong}`,
})

globalStyle(`${sessions} tbody tr + tr`, {
  borderTop: `1px solid ${vars.line}`,
})

globalStyle(`${sessions} thead`, {
  '@media': {
    [narrowScreen]: {
      position: 'absolute',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
      clipPath: 'inset(50%)',
      whiteSpace: 'nowrap',
    },
  },
})

globalStyle(`${sessions} tbody`, {
  '@media': { [narrowScreen]: { display: 'block' } },
})

globalStyle(`${sessions} tbody tr`, {
  '@media': {
    [narrowScreen]: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '0.125rem 1rem',
      padding: '0.5rem 0.75rem',
    },
  },
})

globalStyle(`${sessions} td`, {
  '@media': { [narrowScreen]: { padding: '0', whiteSpace: 'normal' } },
})

globalStyle(`${sessions} td:first-child, ${sessions} td:nth-child(2), ${sessions} td:nth-child(n + 6)`, {
  '@media': { [narrowScreen]: { flexBasis: '100%' } },
})

globalStyle(`${sessions} td:first-child`, {
  '@media': { [narrowScreen]: { fontWeight: '600' } },
})

globalStyle(`${sessions} td[data-label]::before`, {
  '@media': {
    [narrowScreen]: {
      content: "attr(data-label) / ''",
      marginRight: '0.375rem',
      color: vars.muted,
    },
  },
})

globalStyle(`${sessions} td:last-child`, {
  whiteSpace: 'normal',
})
