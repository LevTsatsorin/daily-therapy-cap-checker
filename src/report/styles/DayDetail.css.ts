import { globalStyle, style } from '@vanilla-extract/css'

import { narrowScreen, vars } from '@/report/styles/theme.css'

export const detail = style({})

globalStyle(`${detail} > p`, {
  maxWidth: '65ch',
  fontWeight: '600',
})

export const sessions = style({
  marginTop: '0.75rem',
  borderCollapse: 'collapse',
  border: `1px solid ${vars.line}`,
  background: vars.surface,
  fontSize: '0.875rem',
  '@media': { [narrowScreen]: { display: 'block', width: '100%' } },
})

export const notCounted = style({
  display: 'block',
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
  padding: '0.375rem 0.75rem',
  textAlign: 'left',
  verticalAlign: 'top',
  whiteSpace: 'nowrap',
})

globalStyle(`${sessions} thead th`, {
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

globalStyle(`${sessions} td:first-child, ${sessions} td:nth-child(2), ${sessions} td:last-child`, {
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
